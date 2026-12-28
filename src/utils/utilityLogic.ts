/**
 * Pure decoupled utility logic shared across tools and unit tests.
 */

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMS = '0123456789';
const SYMS = '!@#$%^&*()-_=+[]{};:,.<>?';
const AMBIGUOUS = /[Il1O0|`'"]/g;

export function buildPasswordCharset(opts: PasswordOptions): string {
  let pool = '';
  if (opts.uppercase) pool += UPPER;
  if (opts.lowercase) pool += LOWER;
  if (opts.numbers) pool += NUMS;
  if (opts.symbols) pool += SYMS;
  if (opts.excludeAmbiguous) pool = pool.replace(AMBIGUOUS, '');
  return pool;
}

export function generatePassword(
  opts: PasswordOptions,
  randomFn?: (max: number) => number
): string {
  const pool = buildPasswordCharset(opts);
  if (!pool) return '';
  const length = Math.max(4, Math.min(128, Math.round(opts.length)));
  const pick =
    randomFn ??
    ((max: number) => {
      const cryptoObj = globalThis.crypto;
      if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        const limit = Math.floor(0xffffffff / max) * max;
        let val = 0;
        do {
          cryptoObj.getRandomValues(buf);
          val = buf[0];
        } while (val >= limit);
        return val % max;
      }
      return Math.floor(Math.random() * max);
    });

  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += pool[pick(pool.length)];
  }
  return out;
}

export function estimatePasswordEntropyBits(password: string): number {
  if (!password) return 0;
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 28;
  return Math.round(password.length * Math.log2(Math.max(1, poolSize)));
}

export function generateRandomNumbers(opts: {
  min: number;
  max: number;
  count: number;
  allowDuplicates: boolean;
  sort?: boolean;
}): number[] {
  const low = Math.ceil(Math.min(opts.min, opts.max));
  const high = Math.floor(Math.max(opts.min, opts.max));
  const range = high - low + 1;
  const target = Math.max(1, Math.min(opts.allowDuplicates ? 100 : Math.min(100, range), Math.round(opts.count)));

  const results: number[] = [];
  if (opts.allowDuplicates) {
    for (let i = 0; i < target; i += 1) {
      results.push(low + Math.floor(Math.random() * range));
    }
  } else {
    const used = new Set<number>();
    while (results.length < target && used.size < range) {
      const n = low + Math.floor(Math.random() * range);
      if (!used.has(n)) {
        used.add(n);
        results.push(n);
      }
    }
  }

  return opts.sort ? results.sort((a, b) => a - b) : results;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function splitIntoTeams(names: string[], teamCount: number): string[][] {
  const cleaned = names.map((n) => n.trim()).filter(Boolean);
  const k = Math.max(2, Math.min(12, Math.round(teamCount)));
  const shuffled = shuffleArray(cleaned);
  const teams: string[][] = Array.from({ length: Math.min(k, Math.max(1, shuffled.length)) }, () => []);
  shuffled.forEach((name, idx) => {
    teams[idx % teams.length].push(name);
  });
  return teams;
}

export function convertTextCase(
  text: string,
  mode: 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'kebab' | 'snake' | 'toggle'
): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\w\S*/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
    case 'sentence':
      return text
        .toLowerCase()
        .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());
    case 'camel': {
      const parts = text
        .trim()
        .toLowerCase()
        .split(/[\s_-]+/)
        .filter(Boolean);
      return parts
        .map((p, i) => (i === 0 ? p : p[0].toUpperCase() + p.slice(1)))
        .join('');
    }
    case 'kebab':
      return text
        .trim()
        .toLowerCase()
        .replace(/[^\w\s-]+/g, '')
        .replace(/[\s_]+/g, '-');
    case 'snake':
      return text
        .trim()
        .toLowerCase()
        .replace(/[^\w\s-]+/g, '')
        .replace(/[\s-]+/g, '_');
    case 'toggle':
      return [...text]
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
  }
}

export interface DiffRow {
  type: 'same' | 'added' | 'removed';
  leftLine?: number;
  rightLine?: number;
  text: string;
}

/**
 * Simple LCS-based line-by-line text diff for clean visual comparison.
 */
export function diffLines(leftText: string, rightText: string): DiffRow[] {
  const a = leftText.split(/\r?\n/);
  const b = rightText.split(/\r?\n/);
  const n = a.length;
  const m = b.length;

  // Fallback for very huge texts to stay snappy in browser
  if (n * m > 120_000) {
    const out: DiffRow[] = [];
    const max = Math.max(n, m);
    for (let i = 0; i < max; i += 1) {
      if (i < n && i < m && a[i] === b[i]) {
        out.push({ type: 'same', leftLine: i + 1, rightLine: i + 1, text: a[i] });
      } else {
        if (i < n) out.push({ type: 'removed', leftLine: i + 1, text: a[i] });
        if (i < m) out.push({ type: 'added', rightLine: i + 1, text: b[i] });
      }
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ type: 'same', leftLine: i + 1, rightLine: j + 1, text: a[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'removed', leftLine: i + 1, text: a[i] });
      i += 1;
    } else {
      out.push({ type: 'added', rightLine: j + 1, text: b[j] });
      j += 1;
    }
  }
  while (i < n) {
    out.push({ type: 'removed', leftLine: i + 1, text: a[i] });
    i += 1;
  }
  while (j < m) {
    out.push({ type: 'added', rightLine: j + 1, text: b[j] });
    j += 1;
  }
  return out;
}

export interface RegexMatchInfo {
  match: string;
  index: number;
  groups: string[];
}

export function runRegexTest(
  pattern: string,
  flags: string,
  sampleText: string
): { valid: boolean; error?: string; matches: RegexMatchInfo[] } {
  if (!pattern) return { valid: true, matches: [] };
  try {
    const safeFlags = flags.includes('g') ? flags : `${flags}g`;
    const re = new RegExp(pattern, safeFlags);
    const matches: RegexMatchInfo[] = [];
    let exec: RegExpExecArray | null;
    let guard = 0;
    while ((exec = re.exec(sampleText)) !== null && guard < 200) {
      guard += 1;
      matches.push({
        match: exec[0],
        index: exec.index,
        groups: exec.slice(1).map((g) => g ?? ''),
      });
      if (exec[0].length === 0) re.lastIndex += 1;
    }
    return { valid: true, matches };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid regular expression',
      matches: [],
    };
  }
}

export function parsePageRange(input: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [sRaw, eRaw] = part.split('-').map((x) => parseInt(x.trim(), 10));
      if (!Number.isFinite(sRaw) || !Number.isFinite(eRaw)) continue;
      const start = Math.max(1, Math.min(sRaw, eRaw));
      const end = Math.min(maxPages, Math.max(sRaw, eRaw));
      for (let p = start; p <= end; p += 1) pages.add(p);
    } else {
      const n = parseInt(part, 10);
      if (Number.isFinite(n) && n >= 1 && n <= maxPages) pages.add(n);
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}

export function formatTimeInZone(date: Date, timeZone: string): {
  time: string;
  day: string;
  hour24: number;
} {
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const dayFmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const hFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  });
  return {
    time: timeFmt.format(date),
    day: dayFmt.format(date),
    hour24: parseInt(hFmt.format(date), 10) % 24,
  };
}
