import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, fixtures, noPosts } from './helpers.mjs';

const html = () => read('index.html');

test('finance focus leads the homepage', () => {
  const h = html();
  assert.ok(h.includes('Finance automation · Financial systems · AI'));
  assert.ok(h.includes('Finance systems that do the busywork, so people can do the thinking.'));
  assert.match(h, /href="\/work\/"[^>]*>See my work</);
  assert.ok(h.includes('live finance automations'));
  for (const t of ['automated month-end close', 'Information Systems certificate', 'FMVA']) assert.ok(h.includes(t), t);
  assert.equal((h.match(/>In progress</g) || []).length, 3);
  assert.match(h, /alex-lanterman\.jpg/);
  // Language material stays, below the finance content.
  const book = h.indexOf('B0HRNVH5RV');
  assert.ok(book > h.indexOf('live finance automations'), 'book band sits below the stats');
  assert.ok(h.indexOf('Visit the scripture site') > book, 'Hebrew band sits below the book');
  assert.ok(h.includes('https://xlantz.github.io/scripture-and-languages/'));
  assert.match(h, /type="email"/);
});

test('menu leads with Work', () => {
  const nav = html().match(/<nav aria-label="Main"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.match(nav, /^\s*<a href="\/work\/"/);
});

test('nothing unfinished is promised', () => {
  const h = html();
  assert.doesNotMatch(h, /coming soon/i);
  assert.doesNotMatch(h, /Follow the series/);
});

if (fixtures) {
  test('populated shelves and latest posts show', () => {
    const h = html();
    assert.match(h, /Pick a topic/);
    assert.match(h, /Latest/);
    assert.ok(h.includes('/writing/scams/') && h.includes('/writing/language/'));
    assert.ok(!h.includes('/writing/persuasion/') && !h.includes('/writing/money-belief/'));
  });
} else if (noPosts) {
  test('no shelves or latest list without posts', () => {
    const h = html();
    assert.doesNotMatch(h, /Pick a topic/);
    assert.doesNotMatch(h, />Latest</);
  });
}
