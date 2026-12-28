import Fuse from 'fuse.js';
import type { ToolDefinition } from '../types/registry';
import { calculatePercentOf, formatLocaleNumber } from './calculations';
import { convertLength, feetAndInchesToCm, gajToLandBreakdown, sqFeetToLandBreakdown } from './converters';

export interface SearchHit {
  tool: ToolDefinition;
  score: number;
  quickAnswer?: string;
}

const STOP_WORDS = new Set([
  'my', 'a', 'an', 'the', 'to', 'in', 'into', 'for', 'of', 'with', 'how', 'do', 'i',
  'want', 'need', 'can', 'please', 'me', 'help', 'file', 'files', 'two', 'this', 'on',
]);

// Map natural-language everyday phrases to strong search terms without any AI API
const INTENT_EXPANSIONS: Array<{ pattern: RegExp; boostTerms: string[] }> = [
  { pattern: /(make|shrink|reduce|lower|smaller).*(photo|image|pic|picture|jpg|png)/i, boostTerms: ['image-compressor', 'photo-size-reducer-kb'] },
  { pattern: /(kb|kilobyte|100\s*kb|50\s*kb|200\s*kb|20\s*kb|target size)/i, boostTerms: ['photo-size-reducer-kb', 'image-compressor'] },
  { pattern: /(resize|dimensions|width|height|pixels).*(photo|image|pic)/i, boostTerms: ['image-resizer'] },
  { pattern: /(merge|combine|join|put together).*(pdf)/i, boostTerms: ['pdf-merger'] },
  { pattern: /(compress|shrink|smaller|reduce).*(pdf)/i, boostTerms: ['pdf-compressor'] },
  { pattern: /(jpg|jpeg|png|photo|image|picture).*(to|into).*(pdf)/i, boostTerms: ['jpg-to-pdf'] },
  { pattern: /(old|age|birthday|born|dob)/i, boostTerms: ['age-calculator'] },
  { pattern: /(discount|sale|off|price after|coupon)/i, boostTerms: ['discount-calculator'] },
  { pattern: /(gst|vat|tax)/i, boostTerms: ['gst-calculator'] },
  { pattern: /(emi|loan|mortgage|monthly payment|installment)/i, boostTerms: ['emi-calculator'] },
  { pattern: /(percent|%|percentage)/i, boostTerms: ['percentage-calculator'] },
  { pattern: /(feet|foot|ft).*(cm|centimeter|centimetre)/i, boostTerms: ['feet-to-cm', 'length-converter'] },
  { pattern: /(height|tall)/i, boostTerms: ['height-converter'] },
  { pattern: /(ruler|measure screen).*(inch|in\b)/i, boostTerms: ['online-ruler-inches'] },
  { pattern: /(ruler|measure screen)/i, boostTerms: ['online-ruler-cm', 'online-ruler-inches'] },
  { pattern: /(gaj).*(sq|square|ft|feet)/i, boostTerms: ['gaj-to-square-feet'] },
  { pattern: /(sq|square|ft|feet).*(gaj)/i, boostTerms: ['square-feet-to-gaj'] },
  { pattern: /(word|essay|character|reading time|count)/i, boostTerms: ['word-counter'] },
  { pattern: /(json|prettify|beautify|minify|validate)/i, boostTerms: ['json-formatter'] },
];

export function detectQuickAnswer(rawQuery: string): { toolId: string; answer: string } | null {
  const q = rawQuery.trim();
  if (!q) return null;

  // Pattern: "5 feet to cm" or "5 ft 6 in to cm"
  const ftInMatch = /(\d+(?:\.\d+)?)\s*(?:ft|feet|foot)\s*(?:(\d+(?:\.\d+)?)\s*(?:in|inch|inches))?\s*(?:to|into|in)\s*(?:cm|centimeter|centimeters|centimetre)/i.exec(q);
  if (ftInMatch) {
    const ft = Number(ftInMatch[1]);
    const inch = ftInMatch[2] ? Number(ftInMatch[2]) : 0;
    const cm = feetAndInchesToCm(ft, inch);
    return {
      toolId: inch > 0 ? 'height-converter' : 'feet-to-cm',
      answer: `${ft} ft${inch > 0 ? ` ${inch} in` : ''} = ${formatLocaleNumber(cm, 'en-US', 2)} cm`,
    };
  }

  // Pattern: "15% of 200"
  const pctMatch = /(\d+(?:\.\d+)?)\s*%\s*(?:of|discount on)\s*\$?(\d+(?:\.\d+)?)/i.exec(q);
  if (pctMatch) {
    const pct = Number(pctMatch[1]);
    const total = Number(pctMatch[2]);
    const res = calculatePercentOf(pct, total);
    if (/discount/i.test(q)) {
      const after = total - res.value;
      return {
        toolId: 'discount-calculator',
        answer: `${pct}% off ${total} = ${formatLocaleNumber(after, 'en-US', 2)} (save ${formatLocaleNumber(res.value, 'en-US', 2)})`,
      };
    }
    return {
      toolId: 'percentage-calculator',
      answer: `${pct}% of ${total} = ${formatLocaleNumber(res.value, 'en-US', 2)}`,
    };
  }

  // Pattern: "100 gaj to sq ft"
  const gajMatch = /(\d+(?:\.\d+)?)\s*gaj\s*(?:to|in|into)\s*(?:sq\s*ft|sqft|square\s*feet)/i.exec(q);
  if (gajMatch) {
    const gaj = Number(gajMatch[1]);
    const res = gajToLandBreakdown(gaj);
    return {
      toolId: 'gaj-to-square-feet',
      answer: `${gaj} gaj = ${formatLocaleNumber(res.sqFeet, 'en-US', 2)} sq ft`,
    };
  }

  // Pattern: "900 sq ft to gaj"
  const sqftMatch = /(\d+(?:\.\d+)?)\s*(?:sq\s*ft|sqft|square\s*feet)\s*(?:to|in|into)\s*gaj/i.exec(q);
  if (sqftMatch) {
    const sqft = Number(sqftMatch[1]);
    const res = sqFeetToLandBreakdown(sqft);
    return {
      toolId: 'square-feet-to-gaj',
      answer: `${sqft} sq ft = ${formatLocaleNumber(res.gaj, 'en-US', 2)} gaj`,
    };
  }

  // Pattern: "10 km to miles" or "5 m to ft"
  const lenMatch = /(\d+(?:\.\d+)?)\s*(mm|cm|m|km|in|ft|yd|mi|miles|meters|inches)\s*(?:to|into|in)\s*(mm|cm|m|km|in|ft|yd|mi|miles|meters|inches)/i.exec(q);
  if (lenMatch) {
    const norm = (u: string) => {
      const l = u.toLowerCase();
      if (l === 'miles') return 'mi';
      if (l === 'meters') return 'm';
      if (l === 'inches') return 'in';
      return l as 'mm' | 'cm' | 'm' | 'km' | 'in' | 'ft' | 'yd' | 'mi';
    };
    const val = Number(lenMatch[1]);
    const from = norm(lenMatch[2]);
    const to = norm(lenMatch[3]);
    const result = convertLength(val, from, to);
    return {
      toolId: 'length-converter',
      answer: `${val} ${from} = ${formatLocaleNumber(result, 'en-US', 4)} ${to}`,
    };
  }

  return null;
}

export function searchTools(tools: ToolDefinition[], rawQuery: string, limit = 10): SearchHit[] {
  const query = rawQuery.trim();
  if (!query) return [];

  const quick = detectQuickAnswer(query);
  const boostedIds = new Map<string, number>();

  if (quick) {
    boostedIds.set(quick.toolId, 1.0);
  }

  for (const intent of INTENT_EXPANSIONS) {
    if (intent.pattern.test(query)) {
      intent.boostTerms.forEach((id, idx) => {
        const current = boostedIds.get(id) ?? 0;
        boostedIds.set(id, Math.max(current, 0.9 - idx * 0.1));
      });
    }
  }

  const cleanedTokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
  const fuseQuery = cleanedTokens.length > 0 ? cleanedTokens.join(' ') : query;

  const fuse = new Fuse(tools, {
    includeScore: true,
    threshold: 0.42,
    ignoreLocation: true,
    keys: [
      { name: 'name', weight: 0.45 },
      { name: 'keywords', weight: 0.25 },
      { name: 'synonyms', weight: 0.2 },
      { name: 'naturalPhrases', weight: 0.2 },
      { name: 'shortDescription', weight: 0.1 },
    ],
  });

  const fuzzyResults = fuse.search(fuseQuery);
  const scoreMap = new Map<string, { tool: ToolDefinition; score: number }>();

  for (const res of fuzzyResults) {
    const relevance = 1 - (res.score ?? 0.5);
    scoreMap.set(res.item.id, { tool: res.item, score: relevance });
  }

  // Merge exact intent boosts so natural phrases rank accurately even with fuzzy threshold
  for (const tool of tools) {
    const boost = boostedIds.get(tool.id);
    if (boost) {
      const existing = scoreMap.get(tool.id);
      const nextScore = existing ? Math.max(existing.score + 0.35, boost) : boost;
      scoreMap.set(tool.id, { tool, score: nextScore });
    }
  }

  return Array.from(scoreMap.values())
    .sort((a, b) => {
      // Always prefer implemented tools over planned tools at similar relevance
      const implBonusA = a.tool.implementationStatus === 'implemented' ? 0.25 : 0;
      const implBonusB = b.tool.implementationStatus === 'implemented' ? 0.25 : 0;
      return b.score + implBonusB - (a.score + implBonusA);
    })
    .slice(0, limit)
    .map((entry) => ({
      tool: entry.tool,
      score: entry.score,
      quickAnswer: quick && quick.toolId === entry.tool.id ? quick.answer : undefined,
    }));
}
