import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, exists, fixtures } from './helpers.mjs';

test('each page exists with its heading', () => {
  for (const [p, h] of [['book', "You&#39;re Not Bad at Languages|You're Not Bad at Languages"], ['projects', 'Projects'], ['work', 'Work'], ['about', 'About']]) {
    assert.match(read(`${p}/index.html`), new RegExp(`<h1[^>]*>(${h})</h1>`), p);
  }
});

test('projects lists finished work, then in-progress work clearly marked', () => {
  const h = read('projects/index.html');
  for (const s of ['https://www.amazon.com/dp/B0HRNVH5RV', 'https://xlantz.github.io/math-journey/', 'https://xlantz.github.io/scripture-and-languages/'])
    assert.ok(h.includes(s), s);
  const [finished, works] = h.split('In the works');
  assert.ok(works, 'has an In the works section');
  assert.doesNotMatch(finished, /Anatomy of a Scam|in progress/i);
  for (const t of ['Anatomy of a Scam', 'Persuasion &amp; Propaganda', 'scam channel']) assert.ok(works.includes(t), t);
  assert.equal((works.match(/>In progress</g) || []).length, 3);
  assert.doesNotMatch(h, /Kind Influence|coming soon|claude\.ai/i);
});

test('work page tells the automation story without internals', () => {
  const h = read('work/index.html');
  assert.match(h, /13 finance processes/);
  assert.ok(h.includes('https://www.linkedin.com/in/alexander-lanterman/'));
  assert.doesNotMatch(h, /Norman|Snowflake Data Dashboards|loan \d|\.pdf/i);
});

test('about lists hobbies and instruments as a past interest', () => {
  const h = read('about/index.html');
  for (const s of ['Biblical Hebrew', 'chess', 'Strategy and stealth games', 'French horn', 'Growing up']) assert.ok(h.includes(s), s);
});

test('book page sells and offers the free chapter', () => {
  const h = read('book/index.html');
  assert.ok(h.includes('B0HRNVH5RV'));
  assert.match(h, /type="email"/);
});

if (fixtures) test('start here shows picked posts', () => {
  assert.ok(read('start-here/index.html').includes('fixture-mlm-economics'));
});
else test('no start here page without picks', () => assert.ok(!exists('start-here/index.html')));
