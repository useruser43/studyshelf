import puppeteer from 'puppeteer-core';
const [url, out, w, h] = process.argv.slice(2);
const b = await puppeteer.launch({ browser: 'firefox', executablePath: '/usr/bin/firefox', headless: true, args: ['--no-remote'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h });
await p.goto(url, { waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 1500));
await p.screenshot({ path: out }); await b.close();
