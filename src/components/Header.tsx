import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, Volume2, VolumeX, X } from 'lucide-react';
import type { LanguageCode, ToolDefinition } from '../types/registry';
import { CATEGORIES } from '../data/categories';
import { searchTools } from '../utils/search';
import { LANGUAGE_META } from '../utils/i18n';
import { IMPLEMENTED_GAMES } from '../data/games';
import { playClick } from '../utils/sounds';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  enabledLanguages: LanguageCode[];
  allTools: ToolDefinition[];
}

export function Header({
  currentPath,
  onNavigate,
  soundEnabled,
  onToggleSound,
  language,
  onChangeLanguage,
  enabledLanguages,
  allTools,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const catRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const liveCategories = useMemo(() => {
    const liveIds = new Set(
      allTools.filter((t) => t.implementationStatus === 'implemented').map((t) => t.categoryId)
    );
    return CATEGORIES.filter((c) => liveIds.has(c.id) || c.id === 'games-entertainment');
  }, [allTools]);

  const searchHits = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    const gameMatches = IMPLEMENTED_GAMES.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        q === 'game' ||
        q === 'games'
    )
      .slice(0, 3)
      .map((g) => ({
        id: `game:${g.id}`,
        title: `${g.name} (Game)`,
        subtitle: g.shortDescription,
        path: `/games/${g.slug}`,
      }));
    const toolMatches = searchTools(allTools, searchQuery, 6).map((hit) => ({
      id: hit.tool.id,
      title: hit.tool.name,
      subtitle: hit.quickAnswer ? `Quick answer: ${hit.quickAnswer}` : hit.tool.shortDescription,
      path: `/${hit.tool.slug}`,
    }));
    return [...gameMatches, ...toolMatches].slice(0, 8);
  }, [allTools, searchQuery]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    playClick();
    setMobileOpen(false);
    setCatOpen(false);
    setSearchOpen(false);
    onNavigate(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (searchHits.length > 0) {
      playClick();
      const target = searchHits[Math.min(activeIdx, searchHits.length - 1)];
      setSearchOpen(false);
      setSearchQuery('');
      setActiveIdx(0);
      onNavigate(target.path);
    }
  };

  const isNavActive = (path: string) => currentPath === path;

  return (
    <header className="sticky top-0 z-40 bg-[#212529] text-white shadow-[0_1px_2px_rgba(0,0,0,0.18)]">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-5">
        {/* Left: Wordmark + classic nav */}
        <div className="flex items-center gap-5 min-w-0">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="text-[19px] font-medium tracking-tight text-white hover:text-slate-200 whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Kova
          </a>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 text-[14.5px]">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isNavActive('/') ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
              }`}
            >
              Popular
            </a>
            <a
              href="/tools"
              onClick={(e) => handleLink(e, '/tools')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isNavActive('/tools') ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
              }`}
            >
              All Items
            </a>
            <a
              href="/games"
              onClick={(e) => handleLink(e, '/games')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                currentPath.startsWith('/games') ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
              }`}
            >
              Games
            </a>
            <a
              href="/wheel"
              onClick={(e) => handleLink(e, '/wheel')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isNavActive('/wheel') ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
              }`}
            >
              Wheel
            </a>
            <a
              href="/saved"
              onClick={(e) => handleLink(e, '/saved')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                isNavActive('/saved') ? 'text-white font-medium' : 'text-slate-300 hover:text-white'
              }`}
            >
              Saved
            </a>

            {/* Classic Category Dropdown */}
            <div ref={catRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setCatOpen((o) => !o);
                }}
                aria-expanded={catOpen}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Category</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
              </button>

              {catOpen && (
                <div className="absolute left-0 top-[calc(100%+12px)] z-50 w-60 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-1.5 shadow-xl text-slate-800 dark:text-slate-200">
                  {liveCategories.map((cat) => (
                    <a
                      key={cat.id}
                      href={cat.id === 'games-entertainment' ? '/games' : `/categories?category=${cat.id}`}
                      onClick={(e) => handleLink(e, cat.id === 'games-entertainment' ? '/games' : `/categories?category=${cat.id}`)}
                      className="block px-4 py-2 text-[13.5px] hover:bg-slate-100 hover:text-[#2f7ec4] transition-colors"
                    >
                      {cat.name}
                    </a>
                  ))}
                  <div className="my-1 border-t border-slate-100" />
                  <a
                    href="/categories"
                    onClick={(e) => handleLink(e, '/categories')}
                    className="block px-4 py-2 text-[13px] font-medium text-[#2f7ec4] hover:bg-slate-50"
                  >
                    Browse all 26 categories →
                  </a>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Right: Compact Search + Sound + Theme */}
        <div className="flex items-center gap-2 shrink-0">
          <div ref={searchRef} className="relative hidden sm:block">
            <form onSubmit={handleSearchSubmit} className="flex items-center">
              <label htmlFor="kova-nav-search" className="sr-only">
                Search tools
              </label>
              <input
                id="kova-nav-search"
                type="search"
                value={searchQuery}
                autoComplete="off"
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                  setActiveIdx(0);
                }}
                onKeyDown={(e) => {
                  if (!searchOpen || searchHits.length === 0) {
                    if (e.key === 'Escape') setSearchOpen(false);
                    return;
                  }
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIdx((i) => (i + 1) % searchHits.length);
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIdx((i) => (i - 1 + searchHits.length) % searchHits.length);
                  } else if (e.key === 'Escape') {
                    setSearchOpen(false);
                  }
                }}
                placeholder="Search tools & games..."
                className="h-9 w-48 md:w-60 rounded-l-[4px] bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#2f7ec4]"
              />
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-r-[4px] bg-[#e2e6ea] hover:bg-[#d3d9df] text-slate-700 transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {searchOpen && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-80 rounded-md border border-slate-200 bg-white shadow-xl overflow-hidden text-slate-900">
                {searchHits.length > 0 ? (
                  <ul role="listbox" className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {searchHits.map((hit, idx) => (
                      <li key={hit.id} role="option" aria-selected={idx === activeIdx}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => {
                            playClick();
                            setSearchOpen(false);
                            setSearchQuery('');
                            setActiveIdx(0);
                            onNavigate(hit.path);
                          }}
                          className={`w-full px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            idx === activeIdx ? 'bg-sky-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-sm font-medium text-[#2f7ec4]">
                            {hit.title}
                          </p>
                          <p className="text-xs text-slate-600 line-clamp-1">
                            {hit.subtitle}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-3 text-xs text-slate-500">
                    No matching tool or game for &ldquo;{searchQuery}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute interactive sounds' : 'Enable interactive sounds'}
            title={soundEnabled ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] text-slate-200 hover:bg-white/10 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-[4px] text-slate-200 hover:bg-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#212529] px-4 py-3 space-y-3">
          <form onSubmit={handleSearchSubmit} className="flex items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools..."
              className="h-10 flex-1 rounded-l-[4px] bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-r-[4px] bg-[#e2e6ea] text-slate-700"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-1.5 text-sm">
            {[
              { label: 'Popular', path: '/' },
              { label: 'Games', path: '/games' },
              { label: 'All Items', path: '/tools' },
              { label: 'Spin Wheel', path: '/wheel' },
              { label: 'Categories', path: '/categories' },
              { label: 'Saved', path: '/saved' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="rounded px-2.5 py-2 text-slate-200 hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-300">
            <label htmlFor="kova-lang-mobile">Language</label>
            <select
              id="kova-lang-mobile"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="h-8 rounded bg-slate-800 px-2 text-white border border-slate-600"
            >
              {enabledLanguages.map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_META[code].nativeLabel}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
