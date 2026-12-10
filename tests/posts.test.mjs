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
  test('the Cultish chapter posts are published on the persuasion shelf', () => {
    for (const slug of ['cultish-chapters-1-2', 'cultish-chapter-3', 'cultish-chapter-4'])
      assert.ok(exists(`posts/${slug}/index.html`), slug);
    assert.match(read('writing/persuasion/index.html'), /Cultish/);
    assert.match(read('posts/reading-cultish-part-1/index.html'), /cultish-chapters-1-2/);
    assert.match(read('index.html'), /href="\/writing\/"/);
  });
}

if (!fixtures && !noPosts) {
  test('the Cultish chapter 4 post is published with its sources', () => {
    const h = read('posts/cultish-chapter-4/index.html');
    assert.match(h, /What I learned/);
    assert.match(h, /How it applies to you/);
    assert.ok(h.includes('https://www.justice.gov/publications/waco/wacotocpg.htm'));
  });
}

if (!fixtures && !noPosts) {
  test('a series lists in reading order', () => {
    for (const page of ['writing/persuasion/index.html', 'writing/index.html']) {
      const h = read(page);
      const i12 = h.indexOf('cultish-chapters-1-2'), i3 = h.indexOf('cultish-chapter-3'), i4 = h.indexOf('cultish-chapter-4');
      assert.ok(i12 > -1 && i12 < i3 && i3 < i4, page);
    }
  });
}
