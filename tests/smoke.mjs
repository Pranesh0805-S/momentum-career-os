// Smoke and accessibility test. Serves the static site, opens every route in Chromium,
// exercises the main flows and fails on console errors, sideways scrolling or serious axe findings.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const failures = [];
const check = (ok, msg) => { if (!ok) { failures.push(msg); console.error('FAIL', msg); } else console.log('ok  ', msg); };
const routes = ['#/', ...Array.from({ length: 8 }, (_, i) => `#/week/${i + 1}`), '#/track', '#/jobs', '#/learnharness', '#/checkin', '#/data'];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, theme] of [[1280, 'light'], [390, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await ctx.addInitScript(t => { try { localStorage.setItem('momentum-theme', t); } catch {} }, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/service worker|favicon/i.test(m.text())) errors.push(m.text()); });
    await page.goto(base);
    for (const r of routes) {
      await page.evaluate(h => { location.hash = h; }, r);
      await page.waitForTimeout(120);
      const info = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 1, active: document.querySelectorAll('.view.active').length }));
      check(!info.overflow && info.active === 1, `${width}px ${theme} ${r}: one view, no sideways scroll`);
    }
    // axe on a few representative pages
    for (const r of ['#/', '#/week/1', '#/track', '#/jobs', '#/checkin']) {
      await page.evaluate(h => { location.hash = h; }, r);
      await page.waitForTimeout(150);
      await page.evaluate(axeSource);
      const bad = await page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id + ' x' + v.nodes.length));
      check(bad.length === 0, `${width}px ${theme} ${r}: no serious axe findings ${bad.join(', ')}`);
    }
    check(errors.length === 0, `${width}px ${theme}: no console errors ${errors.slice(0, 2).join(' | ')}`);
    await ctx.close();
  }

  // flows
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  await page.goto(base + '#/week/1');
  await page.waitForSelector('#view-week .task-check');
  await page.locator('#view-week .task-check').first().check();
  await page.evaluate(() => { location.hash = '#/'; });
  check(/^1 of 40 daily lessons complete$/.test((await page.innerText('#pathCount')).trim()), 'ticking a lesson updates the counter');

  await page.evaluate(() => { location.hash = '#/jobs'; });
  await page.click('#addJobBtn');
  await page.fill('#dialogFields [name=role]', 'ML Engineer');
  await page.fill('#dialogFields [name=company]', 'Acme');
  await page.selectOption('#dialogFields [name=status]', 'Applied');
  await page.click('#dialogSave');
  check(await page.locator('#jobRows tr').count() === 1, 'a job can be added');
  const job = await page.evaluate(() => JSON.parse(localStorage.getItem('momentum-data')).jobs[0]);
  check(!!job.dateApplied && !!job.followUp, 'applied jobs get a date applied and a follow-up date');
  await page.click('[data-job-view=board]');
  check(await page.locator('.kanban-card').count() === 1, 'board view shows the job');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#jobCsvExport')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8');
  check(csv.includes('ML Engineer') && csv.split('\n').length === 2, 'CSV export contains the job');
  const tmp = path.join(root, 'tests', '.import.csv');
  fs.writeFileSync(tmp, 'role,company,status\r\nAI Engineer,Beta,Saved\r\nML Engineer,Acme,Applied\r\n,NoRole,Applied\r\n"=cmd|x",Gamma,Pending\r\n');
  await page.setInputFiles('#jobCsvFile', tmp);
  await page.waitForTimeout(300); fs.unlinkSync(tmp);
  const jobs = await page.evaluate(() => JSON.parse(localStorage.getItem('momentum-data')).jobs);
  check(jobs.length === 3, 'CSV import adds new rows and skips duplicates and blank roles');

  await page.evaluate(() => { location.hash = '#/track'; });
  await page.locator('[data-track=academy]').first().check();
  check(/1 of \d+/.test(await page.innerText('#trackStats')), 'ticking an Academy course updates the track stats');

  await page.evaluate(() => { location.hash = '#/checkin'; });
  await page.fill('#ciHours', '20');
  await page.click('#saveCheckin');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('momentum-data')).checkins.length)) === 1, 'a check-in can be saved');

  await page.evaluate(() => { location.hash = '#/data'; });
  const [bk] = await Promise.all([page.waitForEvent('download'), page.click('#exportData')]);
  const backup = JSON.parse(fs.readFileSync(await bk.path(), 'utf8'));
  check(Array.isArray(backup.tasks) && backup.jobs.length === 3, 'backup export contains tasks and jobs');
  const bad = path.join(root, 'tests', '.bad.json'); fs.writeFileSync(bad, '{"tasks":"nope"}');
  await page.setInputFiles('#importData', bad);
  await page.waitForTimeout(300); fs.unlinkSync(bad);
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('momentum-data')).jobs.length)) === 3, 'an invalid backup is rejected and data is kept');

  // old saved state migrates and keeps jobs
  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(() => { localStorage.setItem('momentum-data', JSON.stringify({ planVersion: 4, tasks: [], jobs: [{ id: 'j1', role: 'Old role', company: 'OldCo', status: 'Applied', url: 'javascript:alert(1)' }] })); });
  const p2 = await ctx2.newPage(); await p2.goto(base);
  const migrated = await p2.evaluate(() => JSON.parse(localStorage.getItem('momentum-data')));
  check(migrated.planVersion >= 6 && migrated.jobs.length === 1 && migrated.jobs[0].url === '', 'old data migrates, keeps jobs and drops unsafe links');
  check(await p2.evaluate(() => document.getElementById('backupBanner').hidden === false), 'the backup banner shows when there is data and no backup');
  await ctx2.close();
} finally {
  await browser.close();
  server.close();
}
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nAll checks passed');
