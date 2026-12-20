// Opens every link in curriculum.js and reports the ones that are gone.
// 404, 410 and DNS failures count as dead. 401, 403 and 429 are reported as "unverified" because many sites block scripts.
// Usage: node scripts/check-links.mjs [--list]   (--list only prints the links, no network)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'curriculum.js'), 'utf8');
const urls = [...new Set([...src.matchAll(/https?:\/\/[^\s'"`)<>\\]+/g)].map(m => m[0].replace(/[.,;]+$/, '')))];

if (process.argv.includes('--list')) { console.log(urls.join('\n')); console.log(`\n${urls.length} links`); process.exit(0); }

async function probe(url) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; momentum-link-check)' } });
    return { url, status: res.status };
  } catch (e) {
    return { url, status: 0, error: String(e.cause?.code || e.name || e) };
  } finally { clearTimeout(timer); }
}

const results = [];
const queue = [...urls];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) results.push(await probe(queue.shift())); }));

const dead = results.filter(r => r.status === 404 || r.status === 410 || /ENOTFOUND/.test(r.error || ''));
const unverified = results.filter(r => [401, 403, 429].includes(r.status) || (r.status === 0 && !dead.includes(r)) || r.status >= 500);
const lines = [`Checked ${results.length} links: ${dead.length} dead, ${unverified.length} unverified.`, ''];
if (dead.length) lines.push('Dead links:', ...dead.map(r => `- ${r.url} (${r.status || r.error})`), '');
if (unverified.length) lines.push('Could not verify (blocked or timed out):', ...unverified.map(r => `- ${r.url} (${r.status || r.error})`));
fs.writeFileSync(path.join(root, 'link-report.md'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(dead.length ? 1 : 0);
