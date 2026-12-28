import type {
  AdminOverrides,
  FeedbackEntry,
  LanguageCode,
  SearchEvent,
  UsageRecord,
} from '../types/registry';

const KEYS = {
  favorites: 'kova_favorites',
  recents: 'kova_recents',
  saveHistoryEnabled: 'kova_save_history',
  searchHistory: 'kova_search_history',
  searchEvents: 'kova_search_events',
  usage: 'kova_usage_records',
  feedback: 'kova_feedback',
  theme: 'kova_theme',
  soundEnabled: 'kova_sound_enabled',
  gameSoundEnabled: 'kova_game_sound_enabled',
  gameHighScores: 'kova_game_high_scores',
  recentGames: 'kova_recent_games',
  language: 'kova_language',
  admin: 'kova_admin_overrides',
  rulerPxPerMm: 'kova_ruler_px_per_mm',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function getFavorites(): string[] {
  return readJson<string[]>(KEYS.favorites, []);
}

export function toggleFavorite(toolId: string): string[] {
  const current = getFavorites();
  const next = current.includes(toolId)
    ? current.filter((id) => id !== toolId)
    : [toolId, ...current];
  writeJson(KEYS.favorites, next);
  return next;
}

export function isHistoryEnabled(): boolean {
  return readJson<boolean>(KEYS.saveHistoryEnabled, true);
}

export function setHistoryEnabled(enabled: boolean): void {
  writeJson(KEYS.saveHistoryEnabled, enabled);
  if (!enabled) {
    writeJson(KEYS.recents, []);
    writeJson(KEYS.searchHistory, []);
  }
}

export function getRecents(): string[] {
  if (!isHistoryEnabled()) return [];
  return readJson<string[]>(KEYS.recents, []);
}

export function recordRecentTool(toolId: string): void {
  if (isHistoryEnabled()) {
    const current = readJson<string[]>(KEYS.recents, []);
    const next = [toolId, ...current.filter((id) => id !== toolId)].slice(0, 8);
    writeJson(KEYS.recents, next);
  }
  recordToolUsage(toolId, 'view');
}

export function clearRecents(): void {
  writeJson(KEYS.recents, []);
}

export function getSearchHistory(): string[] {
  if (!isHistoryEnabled()) return [];
  return readJson<string[]>(KEYS.searchHistory, []);
}

export function recordSearch(query: string, resultCount: number): void {
  const clean = query.trim();
  if (!clean) return;
  if (isHistoryEnabled()) {
    const current = readJson<string[]>(KEYS.searchHistory, []);
    const next = [clean, ...current.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    writeJson(KEYS.searchHistory, next);
  }
  const events = readJson<SearchEvent[]>(KEYS.searchEvents, []);
  events.unshift({ query: clean, resultCount, timestamp: new Date().toISOString() });
  writeJson(KEYS.searchEvents, events.slice(0, 100));
}

export function clearSearchHistory(): void {
  writeJson(KEYS.searchHistory, []);
}

export function getSearchEvents(): SearchEvent[] {
  return readJson<SearchEvent[]>(KEYS.searchEvents, []);
}

export function getUsageRecords(): Record<string, UsageRecord> {
  return readJson<Record<string, UsageRecord>>(KEYS.usage, {});
}

export function recordToolUsage(toolId: string, event: 'view' | 'complete' | 'fail'): void {
  const records = getUsageRecords();
  const existing: UsageRecord = records[toolId] ?? {
    toolId,
    views: 0,
    completions: 0,
    failures: 0,
    lastUsedAt: new Date().toISOString(),
  };
  if (event === 'view') existing.views += 1;
  if (event === 'complete') existing.completions += 1;
  if (event === 'fail') existing.failures += 1;
  existing.lastUsedAt = new Date().toISOString();
  records[toolId] = existing;
  writeJson(KEYS.usage, records);
}

export function getFeedbackEntries(): FeedbackEntry[] {
  return readJson<FeedbackEntry[]>(KEYS.feedback, []);
}

export function submitFeedback(entry: Omit<FeedbackEntry, 'id' | 'createdAt'>): FeedbackEntry {
  const full: FeedbackEntry = {
    ...entry,
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const current = getFeedbackEntries();
  writeJson(KEYS.feedback, [full, ...current].slice(0, 200));
  return full;
}

export function deleteFeedback(id: string): FeedbackEntry[] {
  const next = getFeedbackEntries().filter((f) => f.id !== id);
  writeJson(KEYS.feedback, next);
  return next;
}

export function getStoredTheme(): 'light' {
  try {
    localStorage.setItem(KEYS.theme, 'light');
  } catch {
    // ignore
  }
  return 'light';
}

export function setStoredTheme(_theme: 'light' = 'light'): void {
  try {
    localStorage.setItem(KEYS.theme, 'light');
  } catch {
    // ignore
  }
  document.documentElement.classList.remove('dark');
}

export function isSoundEnabled(): boolean {
  return readJson<boolean>(KEYS.soundEnabled, false);
}

export function setSoundEnabled(enabled: boolean): void {
  writeJson(KEYS.soundEnabled, enabled);
}

export function isGameSoundEnabled(): boolean {
  return readJson<boolean>(KEYS.gameSoundEnabled, false);
}

export function setGameSoundEnabled(enabled: boolean): void {
  writeJson(KEYS.gameSoundEnabled, enabled);
}

export function getGameHighScores(): Record<string, number> {
  return readJson<Record<string, number>>(KEYS.gameHighScores, {});
}

export function getGameHighScore(gameId: string): number | null {
  const scores = getGameHighScores();
  return typeof scores[gameId] === 'number' ? scores[gameId] : null;
}

export function saveGameHighScore(
  gameId: string,
  score: number,
  mode: 'higher' | 'lower' = 'higher'
): boolean {
  const scores = getGameHighScores();
  const prev = scores[gameId];
  const isNewBest =
    typeof prev !== 'number' ? true : mode === 'higher' ? score > prev : score < prev;
  if (isNewBest) {
    scores[gameId] = score;
    writeJson(KEYS.gameHighScores, scores);
  }
  return isNewBest;
}

export function getRecentGames(): string[] {
  if (!isHistoryEnabled()) return [];
  return readJson<string[]>(KEYS.recentGames, []);
}

export function recordRecentGame(gameId: string): void {
  if (!isHistoryEnabled()) return;
  const current = readJson<string[]>(KEYS.recentGames, []);
  const next = [gameId, ...current.filter((id) => id !== gameId)].slice(0, 6);
  writeJson(KEYS.recentGames, next);
}

export function getStoredLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(KEYS.language);
    if (saved === 'en' || saved === 'hi' || saved === 'es') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export function setStoredLanguage(lang: LanguageCode): void {
  try {
    localStorage.setItem(KEYS.language, lang);
  } catch {
    // ignore
  }
}

const DEFAULT_ADMIN: AdminOverrides = {
  disabledToolIds: [],
  seoOverrides: {},
  enabledLanguages: ['en', 'hi', 'es'],
};

export function getAdminOverrides(): AdminOverrides {
  return { ...DEFAULT_ADMIN, ...readJson<Partial<AdminOverrides>>(KEYS.admin, {}) };
}

export function saveAdminOverrides(overrides: AdminOverrides): void {
  writeJson(KEYS.admin, overrides);
}

export function getRulerPxPerMm(): number {
  const stored = readJson<number | null>(KEYS.rulerPxPerMm, null);
  if (stored && Number.isFinite(stored) && stored >= 2 && stored <= 15) return stored;
  // Reasonable CSS default: 96px per inch = 3.7795px per mm
  return 96 / 25.4;
}

export function setRulerPxPerMm(pxPerMm: number): void {
  writeJson(KEYS.rulerPxPerMm, pxPerMm);
}

export function clearAllLocalData(): void {
  Object.values(KEYS).forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}
