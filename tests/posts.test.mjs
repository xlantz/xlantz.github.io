import { test } from 'node:test';
import assert from 'node:assert/strict';
import { read, exists, allFiles, fixtures, noPosts } from './helpers.mjs';

if (fixtures) {
  test('published posts get pages', () => {
    for (const s of ['fixture-mlm-economics', 'fixture-ponzi-basics', 'fixture-false-friends'])
      assert.ok(exists(`posts/${s}/index.html`), s);
  });

  test('drafts appear nowhere', () => {
    assert.ok(!exists('posts/fixture-draft-secret/index.html'));
    for (const [path, body] of allFiles()) {
      assert.ok(!body.includes('fixture-draft-secret'), `draft slug in ${path}`);
      assert.ok(!body.includes('Unfinished draft zebra'), `draft title in ${path}`);
    }
  });

  test('only shelves with posts get pages', () => {
    assert.ok(exists('writing/scams/index.html'));
    assert.ok(exists('writing/language/index.html'));
    assert.ok(!exists('writing/persuasion/index.html'));
    assert.ok(!exists('writing/money-belief/index.html'));
  });

  test('video posts embed YouTube; others do not', () => {
    assert.match(read('posts/fixture-mlm-economics/index.html'), /youtube-nocookie\.com\/embed\/abcDEF12345/);
    assert.doesNotMatch(read('posts/fixture-ponzi-basics/index.html'), /youtube-nocookie/);
  });

  test('sources box and case-file label on scam posts', () => {
    const html = read('posts/fixture-mlm-economics/index.html');
    assert.match(html, /<h2[^>]*>Sources<\/h2>/);
    assert.match(html, /Case file/);
    assert.doesNotMatch(read('posts/fixture-ponzi-basics/index.html'), /<h2[^>]*>Sources<\/h2>/);
  });

  test('every post ends with signup and the book', () => {
    const html = read('posts/fixture-false-friends/index.html');
    assert.ok(html.includes('B0HRNVH5RV'));
    assert.match(html, /type="email"/);
  });

  test('rss lists published posts', () => {
    const rss = read('rss.xml');
    assert.ok(rss.includes('fixture-mlm-economics'));
  });

  test('header shows Writing when posts exist', () => {
    assert.match(read('index.html'), /href="\/writing\/"/);
  });
} else if (noPosts) {
  test('with no posts there is no Writing section', () => {
    assert.ok(!exists('writing/index.html'));
    assert.doesNotMatch(read('index.html'), /href="\/writing\/"/);
  });
}

if (!fixtures && !noPosts) {
  test('the cult article replaces the Cultish chapter posts', () => {
    assert.ok(exists('posts/the-word-cult/index.html'));
    for (const slug of ['cultish-chapters-1-2', 'cultish-chapter-3', 'cultish-chapter-4', 'reading-cultish-part-1'])
      assert.match(read(`posts/${slug}/index.html`), /the-word-cult/, slug);
    const h = read('posts/the-word-cult/index.html');
    assert.match(h, /Jason Scott/);
    assert.match(h, /What to do if you spot the signs/);
    assert.match(read('writing/persuasion/index.html'), /the-word-cult/);
    assert.match(read('index.html'), /href="\/writing\/"/);
  });
}
