import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPasswordCharset,
  convertTextCase,
  diffLines,
  estimatePasswordEntropyBits,
  generatePassword,
  generateRandomNumbers,
  parsePageRange,
  runRegexTest,
  splitIntoTeams,
} from './utilityLogic.ts';

test('generatePassword obeys length and excludes ambiguous characters', () => {
  const opts = {
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: false,
    excludeAmbiguous: true,
  };
  const pool = buildPasswordCharset(opts);
  assert.equal(/[Il1O0]/.test(pool), false);
  let step = 0;
  const pw = generatePassword(opts, (max) => {
    const idx = step % max;
    step += 13;
    return idx;
  });
  assert.equal(pw.length, 20);
  assert.ok(estimatePasswordEntropyBits(pw) > 80);
});

test('generateRandomNumbers honors bounds and uniqueness', () => {
  const nums = generateRandomNumbers({ min: 10, max: 15, count: 6, allowDuplicates: false, sort: true });
  assert.deepEqual(nums, [10, 11, 12, 13, 14, 15]);
});

test('splitIntoTeams distributes members evenly', () => {
  const teams = splitIntoTeams(['A', 'B', 'C', 'D', 'E'], 2);
  assert.equal(teams.length, 2);
  assert.equal(teams[0].length + teams[1].length, 5);
  assert.ok(Math.abs(teams[0].length - teams[1].length) <= 1);
});

test('convertTextCase handles camel, kebab, snake, and title modes', () => {
  assert.equal(convertTextCase('hello chill world', 'camel'), 'helloChillWorld');
  assert.equal(convertTextCase('Hello Chill World!', 'kebab'), 'hello-chill-world');
  assert.equal(convertTextCase('Hello Chill World!', 'snake'), 'hello_chill_world');
  assert.equal(convertTextCase('hello world', 'title'), 'Hello World');
});

test('diffLines marks added and removed lines accurately', () => {
  const rows = diffLines('a\nb\nc', 'a\nx\nc\nd');
  assert.ok(rows.some((r) => r.type === 'removed' && r.text === 'b'));
  assert.ok(rows.some((r) => r.type === 'added' && r.text === 'x'));
  assert.ok(rows.some((r) => r.type === 'added' && r.text === 'd'));
});

test('runRegexTest catches invalid patterns and extracts matches', () => {
  const bad = runRegexTest('[unclosed', 'g', 'abc');
  assert.equal(bad.valid, false);
  const ok = runRegexTest('(\\d+)', 'g', 'foo 12 bar 345');
  assert.equal(ok.valid, true);
  assert.equal(ok.matches.length, 2);
  assert.equal(ok.matches[0].match, '12');
  assert.equal(ok.matches[1].match, '345');
});

test('parsePageRange resolves deduplicated sorted ranges within bounds', () => {
  assert.deepEqual(parsePageRange('1-3, 2, 5, 99', 6), [1, 2, 3, 5]);
});
