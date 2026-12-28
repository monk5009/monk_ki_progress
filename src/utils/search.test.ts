import test from 'node:test';
import assert from 'node:assert/strict';
import { TOOLS } from '../data/tools';
import { detectQuickAnswer, searchTools } from './search';

test('searchTools understands natural everyday phrases without paid AI APIs', () => {
  const imgHits = searchTools(TOOLS, 'make my photo smaller');
  assert.ok(
    imgHits.slice(0, 2).some((h) => h.tool.id === 'image-compressor'),
    'Expected Image Compressor in top 2 for "make my photo smaller"'
  );

  const kbHits = searchTools(TOOLS, 'reduce image size to 100 KB');
  assert.equal(kbHits[0]?.tool.id, 'photo-size-reducer-kb');

  const pdfHits = searchTools(TOOLS, 'merge two PDFs');
  assert.equal(pdfHits[0]?.tool.id, 'pdf-merger');

  const ageHits = searchTools(TOOLS, 'calculate my age');
  assert.equal(ageHits[0]?.tool.id, 'age-calculator');

  const essayHits = searchTools(TOOLS, 'count words in my essay');
  assert.equal(essayHits[0]?.tool.id, 'word-counter');

  const ftHits = searchTools(TOOLS, 'convert 5 feet into cm');
  assert.equal(ftHits[0]?.tool.id, 'feet-to-cm');
  assert.equal(ftHits[0]?.quickAnswer, '5 ft = 152.4 cm');
});

test('detectQuickAnswer computes inline previews accurately', () => {
  assert.deepEqual(detectQuickAnswer('15% of 200'), {
    toolId: 'percentage-calculator',
    answer: '15% of 200 = 30',
  });
  assert.deepEqual(detectQuickAnswer('100 gaj to sq ft'), {
    toolId: 'gaj-to-square-feet',
    answer: '100 gaj = 900 sq ft',
  });
  assert.equal(detectQuickAnswer('something random'), null);
});
