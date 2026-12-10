import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;

export const read = (p) => readFileSync(join(DIST, p), 'utf8');
export const exists = (p) => existsSync(join(DIST, p));
export const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
export const fixtures = !!process.env.SITE_FIXTURES;
export const noPosts = !!process.env.SITE_NO_POSTS;

/** Every text file in dist, as [relativePath, contents]. */
export function allFiles(dir = DIST, base = '') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = join(base, name);
    if (statSync(full).isDirectory()) out.push(...allFiles(full, rel));
    else if (/\.(html|xml|txt|js|css|json)$/.test(name)) out.push([rel, readFileSync(full, 'utf8')]);
  }
  return out;
}
