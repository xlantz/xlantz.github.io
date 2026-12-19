import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, fixtures, noPosts } from './helpers.mjs';

const html = () => read('index.html');

test('hero copy is verbatim', () => {
  const h = html();
  assert.ok(h.includes('Linguist · Author · Finance automation builder'));
  assert.ok(h.includes('How language persuades us, and how to tell when it&#39;s being used against you.') || h.includes("How language persuades us, and how to tell when it's being used against you."));
  assert.ok(h.includes('I read them the way I study scripture: closely, word by word, and in the original language when I can.'));
  assert.match(h, /alex-lanterman\.jpg/);
});

test('book band, Hebrew band and signup are present', () => {
  const h = html();
  assert.ok(h.includes('B0HRNVH5RV'));
  assert.match(h, /Visit the scripture site/);
  assert.ok(h.includes('https://xlantz.github.io/scripture-and-languages/'));
  assert.match(h, /type="email"/);
});

test('finance, software and AI band links to the work page', () => {
  const h = html();
  assert.match(h, /Finance · Software · AI/);
  assert.match(h, /href="\/work\/"[^>]*>See my work</);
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
