import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, src, allFiles } from './helpers.mjs';

test('base layout carries name, fonts and every outbound link', () => {
  const html = read('index.html');
  assert.match(html, /Alex Lanterman/);
  assert.match(html, /fonts\.googleapis\.com\/css2\?family=Fraunces/);
  for (const url of [
    'https://www.youtube.com/@xlantzA',
    'https://www.tiktok.com/@xlantz',
    'https://www.instagram.com/xlantz/',
    'https://xlantz.github.io/math-journey/',
    'https://xlantz.github.io/scripture-and-languages/',
  ]) assert.ok(html.includes(url), `missing ${url}`);
});

test('no phone number anywhere in the built site', () => {
  for (const [path, body] of allFiles()) {
    assert.doesNotMatch(body, /\b\d{3}[.\-) ]\d{3}[.\- ]\d{4}\b/, `phone-like number in ${path}`);
  }
});

test('grids collapse to one column on small screens', () => {
  const css = src('src/styles/global.css');
  assert.match(css, /@media \(max-width: 720px\)[^}]*\{[^}]*grid-template-columns:\s*1fr/s);
});
