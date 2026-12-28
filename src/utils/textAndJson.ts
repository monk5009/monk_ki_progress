export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMinutes: number;
  speakingTimeMinutes: number;
  averageWordLength: number;
  topKeywords: Array<{ word: string; count: number }>;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'are', 'from', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can', 'will', 'all',
  'one', 'out', 'our', 'about', 'into', 'they', 'their', 'them', 'been', 'its',
  'what', 'when', 'where', 'which', 'who', 'would', 'there', 'more', 'some',
]);

export function analyzeText(input: string): TextStats {
  const text = input ?? '';
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s+/g, '').length;
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters,
      charactersNoSpaces,
      sentences: 0,
      paragraphs: 0,
      lines: text ? text.split(/\r?\n/).length : 0,
      readingTimeMinutes: 0,
      speakingTimeMinutes: 0,
      averageWordLength: 0,
      topKeywords: [],
    };
  }

  const wordMatches = trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
  const words = wordMatches.length;

  const sentenceMatches = trimmed
    .split(/[.!?]+(?:\s+|$)/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentences = sentenceMatches.length;

  const paragraphs = trimmed
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const lines = text.split(/\r?\n/).length;

  const totalLetters = wordMatches.reduce((sum, w) => sum + w.length, 0);
  const averageWordLength = words > 0 ? Number((totalLetters / words).toFixed(1)) : 0;

  // Average adult reading speed: 200 WPM; speaking speed: 130 WPM
  const readingTimeMinutes = Math.max(0.1, Number((words / 200).toFixed(1)));
  const speakingTimeMinutes = Math.max(0.1, Number((words / 130).toFixed(1)));

  const counts = new Map<string, number>();
  for (const w of wordMatches) {
    const lower = w.toLowerCase();
    if (lower.length < 3 || STOP_WORDS.has(lower)) continue;
    counts.set(lower, (counts.get(lower) ?? 0) + 1);
  }
  const topKeywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingTimeMinutes,
    speakingTimeMinutes,
    averageWordLength,
    topKeywords,
  };
}

export function formatReadingTime(minutes: number): string {
  if (minutes <= 0) return '0 sec';
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))} sec`;
  const mins = Math.floor(minutes);
  const secs = Math.round((minutes - mins) * 60);
  return secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
}

export interface JsonProcessResult {
  ok: boolean;
  output: string;
  error?: string;
  errorLine?: number;
  errorColumn?: number;
  stats?: {
    type: string;
    keys: number;
    maxDepth: number;
    bytes: number;
  };
}

function measureJsonStructure(value: unknown, depth = 1): { keys: number; maxDepth: number } {
  if (value === null || typeof value !== 'object') {
    return { keys: 0, maxDepth: Math.max(1, depth - 1) };
  }
  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = depth;
    for (const item of value) {
      const sub = measureJsonStructure(item, depth + 1);
      keys += sub.keys;
      if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
    }
    return { keys, maxDepth };
  }
  const entries = Object.entries(value as Record<string, unknown>);
  let keys = entries.length;
  let maxDepth = depth;
  for (const [, v] of entries) {
    const sub = measureJsonStructure(v, depth + 1);
    keys += sub.keys;
    if (sub.maxDepth > maxDepth) maxDepth = sub.maxDepth;
  }
  return { keys, maxDepth };
}

function extractErrorPosition(message: string, source: string): { line?: number; column?: number } {
  const match = /position\s+(\d+)/i.exec(message);
  if (!match) return {};
  const pos = Number(match[1]);
  if (!Number.isFinite(pos) || pos < 0) return {};
  const slice = source.slice(0, pos);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function processJson(
  input: string,
  mode: 'format' | 'minify' | 'validate',
  indent: 2 | 4 | 'tab' = 2
): JsonProcessResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      output: '',
      error: 'Paste or type JSON text first to format or check it.',
    };
  }
  try {
    const parsed = JSON.parse(trimmed);
    const space = indent === 'tab' ? '\t' : indent;
    const output =
      mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, space);
    const structure = measureJsonStructure(parsed);
    const bytes = new TextEncoder().encode(output).length;
    const type = Array.isArray(parsed)
      ? `Array (${parsed.length} items)`
      : parsed === null
      ? 'null'
      : typeof parsed === 'object'
      ? `Object (${Object.keys(parsed as object).length} top keys)`
      : typeof parsed;

    return {
      ok: true,
      output,
      stats: {
        type,
        keys: structure.keys,
        maxDepth: structure.maxDepth,
        bytes,
      },
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const { line, column } = extractErrorPosition(rawMsg, trimmed);
    const friendly = line
      ? `Invalid JSON near line ${line}, column ${column}. Check for missing commas, quotes, or brackets.`
      : `Invalid JSON: ${rawMsg}`;
    return {
      ok: false,
      output: '',
      error: friendly,
      errorLine: line,
      errorColumn: column,
    };
  }
}
