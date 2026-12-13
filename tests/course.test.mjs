import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { read, exists, src } from './helpers.mjs';

test('Course is in the main nav on every page', () => {
  for (const p of ['index.html', 'book/index.html', 'course/index.html'])
    assert.match(read(p), /<nav aria-label="Main"[^>]*>[\s\S]*?href="\/course\/"[^>]*>Course</, p);
});

test('course page shows both tiers and the whole syllabus', () => {
  const h = read('course/index.html');
  assert.match(h, /<h1[^>]*>The Persuasion Course<\/h1>/);
  assert.match(h, /Start here/);
  assert.match(h, /The whole course/);
  for (let m = 1; m <= 8; m++) assert.ok(h.includes(`Module ${m}`), `module ${m}`);
  assert.ok(h.includes('href="/course/the-influence-map/"'), 'links the free lesson');
});

test('with no checkout link, the paid tier offers a waitlist, not a buy button', () => {
  const h = read('course/index.html');
  assert.match(h, /name="tag" value="course-waitlist"/);
  assert.doesNotMatch(h, /Get the full course/);
});

test('free lesson page renders with reps, answers and a way back', () => {
  assert.ok(exists('course/the-influence-map/index.html'));
  const h = read('course/the-influence-map/index.html');
  assert.match(h, /<h1[^>]*>The influence map<\/h1>/);
  assert.match(h, /<details>/);
  assert.match(h, /27\.5 points/);
  assert.ok(h.includes('href="/course/#syllabus"'));
});

test('only free lessons live in the public repo', () => {
  const data = src('src/data/course.ts');
  for (const f of readdirSync(new URL('../src/content/course/', import.meta.url)).filter((f) => f.endsWith('.md') && !f.startsWith('_'))) {
    const id = src(`src/content/course/${f}`).match(/^lesson:\s*'([\d.]+)'/m)[1];
    const row = data.match(new RegExp(`id: '${id.replace('.', '\\.')}'[^\\n]*tier: '(free|paid)'`));
    assert.equal(row && row[1], 'free', `${f} (lesson ${id}) must be a free lesson`);
  }
});

test('all four free lessons get pages, and the syllabus links each one', () => {
  const h = read('course/index.html');
  for (const s of ['the-influence-map', 'aristotles-toolkit', 'arguments-and-fallacies', 'the-con-step-by-step']) {
    assert.ok(exists(`course/${s}/index.html`), s);
    assert.ok(h.includes(`href="/course/${s}/"`), `syllabus links ${s}`);
  }
  assert.doesNotMatch(h, /Coming soon/);
});

test('no personal course details leak onto the course pages', () => {
  for (const p of ['course/index.html', 'course/the-influence-map/index.html', 'course/aristotles-toolkit/index.html', 'course/arguments-and-fallacies/index.html', 'course/the-con-step-by-step/index.html'])
    assert.doesNotMatch(read(p), /CFO|MBA|Polish|claude\.ai|Anki|your mission/i, p);
});

test('free lessons carry interactive pieces, apply-it-now tasks and the script that runs them', () => {
  assert.ok(exists('course/course-interactive.js'), 'script is published');
  assert.ok(exists('course/course-interactive.css'), 'styles are published');
  for (const slug of ['the-influence-map', 'aristotles-toolkit', 'arguments-and-fallacies', 'the-con-step-by-step']) {
    const h = read(`course/${slug}/index.html`);
    assert.match(h, /<div class="cx" data-kind="quiz"><pre class="cx-src">\? /, `${slug}: quiz block`);
    assert.match(h, /data-kind="diagram"/, `${slug}: diagram`);
    assert.match(h, /<div class="apply">[\s\S]*?Apply it now/, `${slug}: apply-it-now task`);
    assert.match(h, /src="\/course\/course-interactive\.js"/, `${slug}: script`);
    assert.match(h, /href="\/course\/course-interactive\.css"/, `${slug}: styles`);
    assert.doesNotMatch(h, /<pre[^>]*data-language="(quiz|spot|diagram|widget)"/, `${slug}: no raw code blocks`);
  }
  assert.match(read('course/arguments-and-fallacies/index.html'), /Module 1 field task/);
});

test('workbook: free pages print from one place, and each task links to its page', () => {
  assert.ok(exists('course/workbook/index.html'));
  const w = read('course/workbook/index.html');
  assert.match(w, /<h1[^>]*>The workbook<\/h1>/);
  assert.match(w, /Print or save as PDF/);
  for (const id of ['wb-1-1-a1', 'wb-1-1-r1', 'wb-1-3-field', 'wb-6-1-r3']) assert.match(w, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(w, /id="wb-2-1/, 'no paid lessons in the public workbook');
  assert.doesNotMatch(w, /<summary>Answer key/, 'answer keys stay in the lessons');
  const l = read('course/the-influence-map/index.html');
  assert.match(l, /href="\/course\/workbook\/#wb-1-1-a1"/);
  assert.match(l, /href="\/course\/workbook\/#wb-1-1"/);
  assert.match(read('course/index.html'), /href="\/course\/workbook\/"/);
});

test('progress: lessons can be marked complete, and the course page tracks only lessons that exist', () => {
  const l = read('course/the-influence-map/index.html');
  assert.match(l, /data-done-toggle="1\.1"/);
  assert.match(l, /data-progress[^>]*data-ids="1\.1,1\.2,1\.3,6\.1"/);
  const c = read('course/index.html');
  assert.match(c, /data-label="Your progress through the free lessons"[^>]*data-ids="1\.1,1\.2,1\.3,6\.1"|data-ids="1\.1,1\.2,1\.3,6\.1"[^>]*data-label="Your progress through the free lessons"/);
  assert.match(c, /data-done-mark="6\.1"/);
  assert.doesNotMatch(c, /data-done-mark="2\.1"/, 'no marks for lessons without a page');
  assert.match(c, /course-interactive\.js/);
});

test('reading list: every cited work in one place, linked from the course page', () => {
  assert.ok(exists('course/reading/index.html'));
  const r = read('course/reading/index.html');
  assert.match(r, /<h1[^>]*>Reading list<\/h1>/);
  for (const t of ['The Uses of Argument', 'Influence: The Psychology of Persuasion', 'The Making of a Moonie', 'Tools and where to report']) assert.ok(r.includes(t), t);
  assert.match(r, /href="\/course\/the-influence-map\/"/, 'free lessons are linked');
  assert.doesNotMatch(r, /href="\/course\/[^"]*two-routes/, 'paid lessons are not linked');
  assert.match(read('course/index.html'), /href="\/course\/reading\/"/);
});
