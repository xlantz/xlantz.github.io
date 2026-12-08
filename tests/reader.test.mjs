import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, exists, src, allFiles } from './helpers.mjs';

const path = src('src/site.config.ts').match(/freeChapterPath: '([^']+)'/)[1];
const page = `${path.replace(/^\//, '')}index.html`;

test('reader page exists, is noindex and holds both sections', () => {
  assert.match(path, /^\/read\/[0-9a-f]{16}\/$/);
  assert.ok(exists(page));
  const h = read(page);
  assert.match(h, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(h, /<h2[^>]*>Introduction<\/h2>/);
  assert.match(h, /<h2[^>]*>Common Myths and Misconceptions<\/h2>/);
  assert.ok((h.match(/Buy on Amazon/g) || []).length >= 2, 'Buy on Amazon after each section');
  assert.match(h, /talent is seasoning, not the meal/);
});

test('reader page blocks printing and copying', () => {
  const css = src('src/styles/reader.css');
  assert.match(css, /@media print[^{]*\{[^}]*\.reader-article[^}]*display:\s*none/s);
  assert.match(css, /user-select:\s*none/);
  const js = src('src/scripts/reader-guard.ts');
  for (const ev of ['copy', 'cut', 'contextmenu', 'keydown']) assert.ok(js.includes(`'${ev}'`), ev);
});

test('reader path is linked from nowhere else', () => {
  for (const [file, body] of allFiles()) {
    if (file === page) continue;
    assert.ok(!body.includes(path), `reader path leaked in ${file}`);
  }
});

test('signup form posts to Buttondown', () => {
  assert.match(read('index.html'), /action="https:\/\/buttondown\.com\/api\/emails\/embed-subscribe\/xlantz"/);
});
