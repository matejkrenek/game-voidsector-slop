// Is the list of changes in order? npm run changelog. The newest version has to be the one in package.json, because the apps and Steam take it from there
import { readFileSync } from 'node:fs';
import versions from './changelog.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')), wrong = [], parts = v => v.split('.').map(Number);
const older = (a, b) => { const [p, q] = [parts(a), parts(b)], i = p.findIndex((n, k) => n !== q[k]); return i >= 0 && p[i] < q[i]; };
if (versions[0].version !== version) wrong.push(`package.json says ${version}, data/changelog.js ${versions[0].version}`);
versions.forEach((v, i) => {
  if (!/^\d+\.\d+\.\d+$/.test(v.version)) wrong.push(`${v.version} is not a version like 1.2.3`);
  if (!/^\d{4}-\d\d-\d\d$/.test(v.date) || Number.isNaN(Date.parse(v.date))) wrong.push(`${v.version} has a wrong date, ${v.date}`);
  if (!v.changes?.length) wrong.push(`${v.version} has no changes`);
  const next = versions[i + 1];
  if (next && !older(next.version, v.version)) wrong.push(`${v.version} stands over ${next.version}, but is not newer`);
  if (next && next.date > v.date) wrong.push(`${v.version} is from ${v.date}, before ${next.version}`);
});
console.log(wrong.length ? wrong.join('\n') : `Version ${version}, ${versions.length} versions in the list of changes`);
process.exit(wrong.length ? 1 : 0);
