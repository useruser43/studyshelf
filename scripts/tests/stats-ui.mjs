// Browser test of the Break Room stats UI (opens count, Report broken, Top chip).
//   With the API:    npm run dev:api   (fresh state: rm -rf .wrangler/state first)
//                    node scripts/tests/stats-ui.mjs http://localhost:8787 api
//   Without the API: npx astro preview --port 4329
//                    node scripts/tests/stats-ui.mjs http://localhost:4329 static
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const [B, mode] = process.argv.slice(2);
const ROOM = fs.readFileSync(new URL('../../src/data/room.ts', import.meta.url), 'utf8').match(/room = '([0-9a-f]+)'/)[1];
const SLUG = 'bloxorz';
let failed = 0;
const ok = (name, cond, info = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ' ' + info}`); if (!cond) failed++; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ browser: 'firefox', executablePath: '/usr/bin/firefox', headless: true, args: ['--no-remote'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.message || e)));
const state = () => page.evaluate(() => {
  const vis = (el) => !!el && !el.hidden && el.offsetParent !== null;
  const opens = document.querySelector('[data-opens]');
  const btn = document.querySelector('[data-report]');
  return { opens: vis(opens) ? opens.textContent.trim() : null, report: vis(btn) ? btn.textContent.trim() : null, reportDisabled: btn?.disabled ?? null };
});

await page.goto(`${B}/${ROOM}/${SLUG}/`, { waitUntil: 'load' });
await wait(2500);
let s = await state();

if (mode === 'api') {
  ok('opens-shown', s.opens === '1 open', JSON.stringify(s));
  ok('report-shown', s.report === 'Report broken', JSON.stringify(s));
  await page.click('[data-report]');
  await page.type('[data-report-note]', 'black screen');
  await page.click('[data-report-send]');
  await wait(1500);
  const msg = await page.$eval('[data-report-status]', (e) => e.textContent.trim());
  ok('report-thanks', msg === "Thanks, we'll take a look.", msg);
  await page.reload({ waitUntil: 'load' });
  await wait(2500);
  s = await state();
  ok('report-remembered', s.report === 'Reported' && s.reportDisabled === true, JSON.stringify(s));

  await page.goto(`${B}/${ROOM}/`, { waitUntil: 'load' });
  await wait(2500);
  const top = await page.evaluate(() => {
    const chip = document.querySelector('[data-top]');
    if (!chip || chip.hidden) return { chip: false };
    chip.click();
    const shown = [...document.querySelectorAll('[data-grid] .tile')].filter((c) => !c.hidden);
    return { chip: true, label: chip.textContent.trim(), shown: shown.map((c) => c.dataset.slug) };
  });
  ok('top-chip', top.chip && top.label === 'Top' && top.shown.length === 1 && top.shown[0] === SLUG, JSON.stringify(top));
  const back = await page.evaluate(() => {
    document.querySelector('.chip[data-category=""]').click();
    return [...document.querySelectorAll('[data-grid] .tile')].filter((c) => !c.hidden).length;
  });
  ok('all-chip-restores', back > 200, String(back));
} else {
  ok('static-no-opens', s.opens === null, JSON.stringify(s));
  ok('static-no-report', s.report === null, JSON.stringify(s));
  await page.goto(`${B}/${ROOM}/`, { waitUntil: 'load' });
  await wait(2000);
  const chip = await page.evaluate(() => { const c = document.querySelector('[data-top]'); return !!c && !c.hidden; });
  ok('static-no-top', chip === false);
}
ok('no-page-errors', errors.length === 0, JSON.stringify(errors.slice(0, 3)));
await browser.close();
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
