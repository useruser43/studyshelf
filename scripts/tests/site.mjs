// Browser test of the built site (served under /studyledge/ like GitHub Pages).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
// The secret room's address, read from src/data/room.ts.
const ROOM = fs.readFileSync(new URL('../../src/data/room.ts', import.meta.url), 'utf8').match(/room = '([0-9a-f]+)'/)[1];

const ROOT = process.argv[2];             // folder containing studyledge/
const ORIGIN = 'http://localhost:8088';
const B = ORIGIN + '/studyledge';
const problems = [];
const note = (where, what) => { problems.push(`${where}: ${what}`); };

const browser = await puppeteer.launch({
  browser: 'firefox', executablePath: '/usr/bin/firefox', headless: true,
  args: ['--no-remote'],
});

async function openPage(width = 1366, height = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  page.on('console', (m) => { if (m.type() === 'error') note(page.url(), 'console error: ' + m.text().slice(0, 200)); });
  page.on('pageerror', (e) => note(page.url(), 'JS exception: ' + String(e.message || e).slice(0, 200)));
  page.on('requestfailed', (r) => r.failure()?.errorText === 'NS_BINDING_ABORTED' || note(page.url(), 'request failed: ' + r.url().replace(ORIGIN, '') + ' ' + (r.failure()?.errorText || '')));
  page.on('response', (r) => { if (r.status() >= 400) note(page.url(), `HTTP ${r.status()} ${r.url().replace(ORIGIN, '')}`); });
  return page;
}

// 1. Every page loads with no errors (title pages include the viewer frame + Ruffle).
const slugs = fs.readdirSync(`${ROOT}/studyledge/${ROOM}`).filter((s) => s !== "index.html");
const paths = ['/', `/${ROOM}/`, '/about/', '/privacy/', '/terms/', '/contact/', ...slugs.map((s) => `/${ROOM}/${s}/`)];
const page = await openPage();
let n = 0;
for (const p of paths) {
  await page.goto(B + p, { waitUntil: 'load', timeout: 60000 }).catch((e) => note(p, 'load failed ' + e.message));
  if (p.startsWith(`/${ROOM}/`) && p !== `/${ROOM}/`) {
    const ok = await page.$eval('iframe[data-frame]', (f) => !!f.contentDocument?.querySelector('ruffle-player, .error')).catch(() => false);
    if (!ok) note(p, 'viewer frame did not start Ruffle');
  }
  n++;
}
console.log(`pages loaded: ${n}`);

// 2. Break Room interactions.
await page.goto(B + `/${ROOM}/`, { waitUntil: 'load' });
const visible = () => page.$$eval('[data-grid] .tile', (t) => t.filter((x) => !x.hidden).length);
const total = await visible();
await page.type('[data-search]', 'bloons');
const bloons = await visible();
await page.$eval('[data-search]', (i) => { i.value = 'zzzzqq'; i.dispatchEvent(new Event('input')); });
const none = await visible();
const emptyShown = await page.$eval('[data-empty]', (e) => !e.hidden);
await page.$eval('[data-search]', (i) => { i.value = '<img src=x onerror=alert(1)>'; i.dispatchEvent(new Event('input')); });
const xssSafe = await page.$$eval('img[src="x"]', (a) => a.length === 0);
await page.$eval('[data-search]', (i) => { i.value = ''; i.dispatchEvent(new Event('input')); });
await page.click('.chip[data-category="Puzzle"]');
const puzzle = await visible();
const puzzleOnly = await page.$$eval('[data-grid] .tile', (t) => t.filter((x) => !x.hidden).every((x) => x.dataset.category === 'Puzzle'));
await page.click('.chip[data-category=""]');
await page.click('body'); await page.keyboard.press('/');
const slashFocus = await page.evaluate(() => document.activeElement?.matches('[data-search]'));
const allImgsLoaded = await page.evaluate(async () => {
  const imgs = [...document.querySelectorAll('.tile__img')];
  imgs.forEach((i) => (i.loading = 'eager'));
  await Promise.all(imgs.map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })));
  return imgs.filter((i) => !i.naturalWidth).map((i) => i.src);
});
await Promise.all([page.waitForNavigation(), page.click('[data-random]')]);
const randomUrl = page.url();
console.log({ total, bloons, none, emptyShown, xssSafe, puzzle, puzzleOnly, slashFocus, brokenCardImages: allImgsLoaded.length, randomUrl: randomUrl.replace(B, '') });
if (!(bloons > 0 && bloons < total && none === 0 && emptyShown && xssSafe && puzzleOnly && slashFocus && !allImgsLoaded.length && new RegExp(`/${ROOM}/[a-z0-9-]+/$`).test(randomUrl))) note(`/${ROOM}/`, 'interaction check failed');

// 3. Theme toggle persists.
await page.click('[data-theme-toggle]');
await page.reload({ waitUntil: 'load' });
const light = await page.evaluate(() => document.documentElement.dataset.theme);
await page.click('[data-theme-toggle]');
console.log({ themeAfterReload: light });
if (light !== 'light') note('theme', 'light mode not remembered');

// 4. Viewer rejects bad input.
for (const q of ['../../index.html', '..%2F..%2Fabout%2Findex.html', 'x.swf%22%3E%3Cscript%3Ealert(1)%3C/script%3E', 'javascript:alert(1)', '', 'nope.swf']) {
  await page.goto(`${B}/flash/index.html?swf=${q}`, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 800));
  const state = await page.evaluate(() => document.querySelector('.error')?.textContent || (document.querySelector('ruffle-player') ? 'ruffle' : 'other'));
  console.log('viewer', JSON.stringify(q), '->', state);
}
problems.splice(0, problems.length, ...problems.filter((p) => !p.includes('nope.swf')));  // expected 404 for the fake file

// 5. No sideways scrolling at common widths.
for (const w of [320, 375, 390, 768, 1024, 1366, 1920]) {
  const pg = await openPage(w, 800);
  for (const p of ['/', `/${ROOM}/`, `/${ROOM}/bloxorz/`, '/privacy/']) {
    await pg.goto(B + p, { waitUntil: 'load' });
    const over = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (over > 0) note(`${p} @${w}px`, `page is ${over}px wider than the screen`);
  }
  await pg.close();
}

await browser.close();
console.log(`\nproblems: ${problems.length}`);
for (const p of [...new Set(problems)].slice(0, 60)) console.log(' -', p);
