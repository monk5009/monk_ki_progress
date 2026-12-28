import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeText, formatReadingTime, processJson } from './textAndJson';

test('word counter analyzes prose and empty strings accurately', () => {
  const empty = analyzeText('   ');
  assert.equal(empty.words, 0);
  assert.equal(empty.sentences, 0);
  assert.equal(empty.paragraphs, 0);

  const sample = 'Hello world! This is a simple test.\n\nSecond paragraph starts here.';
  const stats = analyzeText(sample);
  assert.equal(stats.words, 11);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);
  assert.ok(stats.characters > stats.charactersNoSpaces);
  assert.equal(formatReadingTime(0), '0 sec');
  assert.equal(formatReadingTime(2.5), '2 min 30 sec');
});

test('JSON processor formats, minifies, validates, and reports errors cleanly', () => {
  const formatted = processJson('{"a":1,"b":[2,3]}', 'format', 2);
  assert.equal(formatted.ok, true);
  assert.ok(formatted.output.includes('\n  "a": 1'));
  assert.equal(formatted.stats?.keys, 2);
  assert.equal(formatted.stats?.maxDepth, 2);

  const minified = processJson('{\n  "x": true\n}', 'minify');
  assert.equal(minified.ok, true);
  assert.equal(minified.output, '{"x":true}');

  const invalid = processJson('{"a": 1, }', 'validate');
  assert.equal(invalid.ok, false);
  assert.ok(invalid.error && invalid.error.includes('Invalid JSON'));

  const empty = processJson('   ', 'format');
  assert.equal(empty.ok, false);
});
