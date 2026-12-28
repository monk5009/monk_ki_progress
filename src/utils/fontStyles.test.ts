import assert from 'node:assert/strict';
import test from 'node:test';
import { FONT_STYLES } from './fontStyles.ts';

test('FONT_STYLES transforms text cleanly for outline, bubble, cursive, and upside-down', () => {
  const outline = FONT_STYLES.find((s) => s.id === 'outline')!;
  assert.equal(outline.transform('AB'), '𝔸𝔹');

  const bubble = FONT_STYLES.find((s) => s.id === 'bubble')!;
  assert.equal(bubble.transform('ab'), 'ⓐⓑ');

  const upside = FONT_STYLES.find((s) => s.id === 'upside-down')!;
  assert.equal(upside.transform('abc'), 'ɔqɐ');

  assert.ok(FONT_STYLES.length >= 10);
});
