import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { TOOLS, getToolBySlug } from './data/tools';
import type { AdminOverrides, LanguageCode } from './types/registry';
import { applyPageSeo } from './utils/seo';
import {
  getAdminOverrides,
  getFavorites,
  getRecents,
  getStoredLanguage,
  isSoundEnabled,
  recordRecentTool,
  saveAdminOverrides,
  setSoundEnabled,
  setStoredLanguage,
  setStoredTheme,
  submitFeedback,
  toggleFavorite,
} from './utils/storage';
import { playToggleSound } from './utils/sounds';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { OfflineBanner } from './components/PWAInstallButton';
import { ToolShell } from './components/ToolShell';
import { ToolRenderer } from './tools/ToolRenderer';
import { HomePage } from './pages/HomePage';
import { AllToolsPage, CategoriesPage, GuidesPage, SavedPage } from './pages/DirectoryPages';
import { AboutPage, BrandPage, ContactPage, PrivacyPage, TermsPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';
import { GamesPage } from './pages/GamesPage';
import { GameShell } from './games/GameShell';
import { GameRenderer } from './games/GameRenderer';
import { getGameBySlug, IMPLEMENTED_GAMES } from './data/games';

function normalizePath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

export default function App() {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => isSoundEnabled());
  const [language, setLanguage] = useState<LanguageCode>(() => getStoredLanguage());
  const [favorites, setFavorites] = useState<string[]>(() => getFavorites());
  const [recents, setRecents] = useState<string[]>(() => getRecents());
  const [adminOverrides, setAdminOverrides] = useState<AdminOverrides>(() => getAdminOverrides());
  const [resetKey, setResetKey] = useState(0);
  const [shareParams, setShareParams] = useState('');
  const [gameScoreVersion, setGameScoreVersion] = useState(0);
  const [requestToast, setRequestToast] = useState<string | null>(null);

  const visibleTools = useMemo(
    () => TOOLS.filter((t) => !adminOverrides.disabledToolIds.includes(t.id)),
    [adminOverrides.disabledToolIds]
  );

  const implementedTools = useMemo(
    () => visibleTools.filter((t) => t.implementationStatus === 'implemented'),
    [visibleTools]
  );

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    window.history.pushState({}, '', `${nextPath}${url.search}`);
    setPath(nextPath);
    setShareParams('');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setPath(normalizePath(window.location.pathname));
      setShareParams('');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    setStoredTheme('light');
  }, []);

  useEffect(() => {
    setStoredLanguage(language);
  }, [language]);

  const activeSlug = path.startsWith('/') ? path.slice(1) : path;
  const activeTool = path !== '/' && !path.startsWith('/games') ? getToolBySlug(activeSlug) : undefined;
  const activeGameSlug = path.startsWith('/games/') ? path.slice('/games/'.length) : '';
  const activeGame = activeGameSlug ? getGameBySlug(activeGameSlug) : undefined;

  // Record real recent usage when opening a live tool
  useEffect(() => {
    if (activeTool && activeTool.implementationStatus === 'implemented') {
      recordRecentTool(activeTool.id);
      setRecents(getRecents());
    }
  }, [activeTool?.id, activeTool?.implementationStatus]);

  // Dynamic SEO metadata per route
  useEffect(() => {
    if (activeTool) {
      const ov = adminOverrides.seoOverrides[activeTool.id];
      applyPageSeo({
        title: ov?.title ?? activeTool.seo.title,
        description: ov?.description ?? activeTool.seo.description,
        canonicalPath: `/${activeTool.slug}`,
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebApplication',
              name: activeTool.name,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              description: ov?.description ?? activeTool.seo.description,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
                { '@type': 'ListItem', position: 2, name: activeTool.name, item: `${window.location.origin}/${activeTool.slug}` },
              ],
            },
            ...(activeTool.howToUse.length > 0
              ? [
                  {
                    '@type': 'HowTo',
                    name: `How to use ${activeTool.name}`,
                    step: activeTool.howToUse.map((text, idx) => ({
                      '@type': 'HowToStep',
                      position: idx + 1,
                      text,
                    })),
                  },
                ]
              : []),
            {
              '@type': 'FAQPage',
              mainEntity: [
                {
                  '@type': 'Question',
                  name: `Is ${activeTool.name} free to use?`,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: `Yes. ${activeTool.name} on Kova is free to use in your browser with no account required.`,
                  },
                },
                {
                  '@type': 'Question',
                  name: `Does ${activeTool.name} upload my data?`,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: activeTool.privacyNote,
                  },
                },
              ],
            },
          ],
        },
      });
      return;
    }

    if (activeGame && activeGame.status === 'implemented') {
      applyPageSeo({
        title: `${activeGame.name} — Play Free Online | Kova Games`,
        description: activeGame.shortDescription,
        canonicalPath: `/games/${activeGame.slug}`,
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'VideoGame',
              name: activeGame.name,
              genre: activeGame.genre,
              playMode: 'SinglePlayer',
              applicationCategory: 'Game',
              operatingSystem: 'All',
              description: activeGame.shortDescription,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Games', item: `${window.location.origin}/games` },
                { '@type': 'ListItem', position: 3, name: activeGame.name, item: `${window.location.origin}/games/${activeGame.slug}` },
              ],
            },
            ...(activeGame.howToPlay.length > 0
              ? [
                  {
                    '@type': 'HowTo',
                    name: `How to play ${activeGame.name}`,
                    step: activeGame.howToPlay.map((text, idx) => ({
                      '@type': 'HowToStep',
                      position: idx + 1,
                      text,
                    })),
                  },
                ]
              : []),
          ],
        },
      });
      return;
    }

    const staticSeo: Record<string, { title: string; description: string }> = {
      '/': {
        title: 'Kova — Everyday Tools & Classic Browser Games',
        description:
          'Free, fast, and private everyday tools and playable browser games. Calculate percentages, GST, EMI, convert units, compress photos, merge PDFs, and play Sudoku, 2048, Snake, and Minesweeper.',
      },
      '/games': {
        title: 'Games & Entertainment — 15 Free Classic Browser Games | Kova',
        description: 'Play 15 free classic browser games including Chess, Checkers, Solitaire, Mahjong Solitaire, Word Search, Tic-Tac-Toe, 2048, Snake, Minesweeper, Sudoku, and Connect Four.',
      },
      '/tools': {
        title: 'All Free Browser Tools | Kova',
        description: `Browse all ${implementedTools.length} working everyday browser tools and utilities on Kova.`,
      },
      '/categories': {
        title: 'Browse All 26 Utility & Game Categories | Kova',
        description: 'Explore Kova across calculators, measurement, land area, PDFs, images, text, developer utilities, games, and more.',
      },
      '/guides': {
        title: 'Helpful Guides — Simple How-To Articles | Kova',
        description: 'Clear step-by-step guides for shrinking photos under 100 KB, calibrating online rulers, GST math, and land units.',
      },
      '/saved': {
        title: 'Saved & Recent Tools | Kova',
        description: 'Access your bookmarked tools and manage your local browser history settings.',
      },
      '/about': {
        title: 'About Kova — Privacy-First Global Tools & Games',
        description: 'Learn about Kova: 56 live browser utilities, 15 classic games, 26 categories, and zero paid APIs.',
      },
      '/contact': {
        title: 'Contact & Tool Requests | Kova',
        description: 'Request a new tool or game, report an issue, or share feedback with Kova.',
      },
      '/privacy': {
        title: 'Privacy Policy | Kova',
        description: 'How Kova keeps your photos, PDFs, and data strictly on your device.',
      },
      '/terms': {
        title: 'Terms of Use | Kova',
        description: 'Simple terms of use for Kova free browser utilities.',
      },
      '/brand': {
        title: 'Brand Identity & Architecture Guide | Kova',
        description: 'Kova visual guidelines, 30 candidate names considered, and developer steps for adding new tools.',
      },
      '/admin': {
        title: 'Workspace Admin | Kova',
        description: 'Local browser workspace admin foundation.',
      },
    };
    const meta = staticSeo[path] ?? {
      title: 'Page Not Found | Kova',
      description: 'Find free everyday tools and games on Kova.',
    };
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const extraGraph: Record<string, unknown> | undefined =
      path === '/'
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                name: 'Kova',
                url: `${origin}/`,
                inLanguage: 'en',
                potentialAction: {
                  '@type': 'SearchAction',
                  target: `${origin}/tools?q={search_term_string}`,
                  'query-input': 'required name=search_term_string',
                },
              },
              {
                '@type': 'Organization',
                name: 'Kova',
                url: `${origin}/`,
                logo: `${origin}/icon.svg`,
              },
              {
                '@type': 'WebApplication',
                name: 'Kova',
                url: `${origin}/`,
                applicationCategory: 'UtilitiesApplication',
                operatingSystem: 'All',
                description:
                  '56 free everyday browser utilities and 15 playable classic browser games running locally with zero uploads.',
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              },
              {
                '@type': 'ItemList',
                name: 'Popular Kova Browser Tools & Games',
                numberOfItems: implementedTools.length + IMPLEMENTED_GAMES.length,
                itemListElement: [
                  ...implementedTools.slice(0, 12).map((t, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    name: t.name,
                    url: `${origin}/${t.slug}`,
                  })),
                  ...IMPLEMENTED_GAMES.slice(0, 6).map((g, idx) => ({
                    '@type': 'ListItem',
                    position: 13 + idx,
                    name: g.name,
                    url: `${origin}/games/${g.slug}`,
                  })),
                ],
              },
              {
                '@type': 'FAQPage',
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: 'Are Kova tools and games completely free?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: `Yes. All ${implementedTools.length} utilities and ${IMPLEMENTED_GAMES.length} classic browser games on Kova are completely free to use with no sign-up required.`,
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Are my uploaded photos, PDFs, or text sent to a server?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'No. Every tool runs locally inside your browser using JavaScript, Canvas, Web Crypto, Web Audio, and pdf-lib, so your files never leave your device.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Does Kova work on mobile phones and offline?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Yes. Kova is mobile-first, responsive, and installable as a Progressive Web App (PWA) so core tools and games work offline after your first visit.',
                    },
                  },
                ],
              },
            ],
          }
        : path === '/games'
          ? {
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'CollectionPage',
                  name: 'Kova Games & Entertainment',
                  url: `${origin}/games`,
                  description: `Play ${IMPLEMENTED_GAMES.length} free classic browser games locally with zero sign-up.`,
                },
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                    { '@type': 'ListItem', position: 2, name: 'Games', item: `${origin}/games` },
                  ],
                },
                {
                  '@type': 'ItemList',
                  name: 'Playable Classic Browser Games',
                  numberOfItems: IMPLEMENTED_GAMES.length,
                  itemListElement: IMPLEMENTED_GAMES.map((g, idx) => ({
                    '@type': 'ListItem',
                    position: idx + 1,
                    name: g.name,
                    url: `${origin}/games/${g.slug}`,
                  })),
                },
              ],
            }
          : undefined;

    applyPageSeo({ ...meta, canonicalPath: path, structuredData: extraGraph });
  }, [path, activeTool, activeGame, adminOverrides.seoOverrides, implementedTools]);

  const handleToggleFavorite = (toolId: string) => {
    setFavorites(toggleFavorite(toolId));
  };

  const handleRequestMissingTool = (query: string) => {
    submitFeedback({
      toolId: 'search-request',
      toolName: 'Missing Tool Request',
      solved: false,
      reason: 'new_tool_request',
      message: query,
    });
    setRequestToast(`Requested "${query}" — saved in the local workspace log.`);
    setTimeout(() => setRequestToast(null), 3500);
  };

  const handleUpdateOverrides = (next: AdminOverrides) => {
    setAdminOverrides(next);
    saveAdminOverrides(next);
  };

  const renderContent = () => {
    if (path === '/') {
      return (
        <HomePage
          allTools={visibleTools}
          implementedTools={implementedTools}
          favorites={favorites}
          recents={recents}
          language={language}
          onToggleFavorite={handleToggleFavorite}
          onNavigate={navigate}
          onRequestMissingTool={handleRequestMissingTool}
        />
      );
    }

    if (path === '/tools') {
      return (
        <AllToolsPage
          allTools={visibleTools}
          implementedTools={implementedTools}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onNavigate={navigate}
          onRequestMissingTool={handleRequestMissingTool}
        />
      );
    }

    if (path === '/categories') {
      return (
        <CategoriesPage
          allTools={visibleTools}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/saved') {
      return (
        <SavedPage
          implementedTools={implementedTools}
          favorites={favorites}
          recents={recents}
          onToggleFavorite={handleToggleFavorite}
          onClearRecents={() => setRecents([])}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/games') return <GamesPage onNavigate={navigate} />;
    if (activeGame && activeGame.status === 'implemented') {
      return (
        <GameShell game={activeGame} highScoreVersion={gameScoreVersion} onNavigate={navigate}>
          <GameRenderer
            gameId={activeGame.id}
            onBestScore={() => setGameScoreVersion((v) => v + 1)}
          />
        </GameShell>
      );
    }

    if (path === '/guides') return <GuidesPage onNavigate={navigate} />;
    if (path === '/about') return <AboutPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/privacy') return <PrivacyPage />;
    if (path === '/terms') return <TermsPage />;
    if (path === '/brand') return <BrandPage />;
    if (path === '/admin') {
      return (
        <AdminPage
          allTools={TOOLS}
          overrides={adminOverrides}
          onUpdateOverrides={handleUpdateOverrides}
        />
      );
    }

    if (activeTool) {
      if (adminOverrides.disabledToolIds.includes(activeTool.id)) {
        return (
          <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {activeTool.name} is temporarily disabled
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              This tool was hidden in the local Workspace Admin panel. Re-enable it there or browse another tool.
            </p>
            <button
              type="button"
              onClick={() => navigate('/tools')}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Browse live tools
            </button>
          </div>
        );
      }

      if (activeTool.implementationStatus !== 'implemented') {
        return (
          <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Planned · Release {activeTool.releaseBatch}
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{activeTool.name}</h1>
            <p className="text-base text-slate-600 dark:text-slate-400">{activeTool.shortDescription}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              We never publish incomplete or fake tools. This utility is on our roadmap and will launch once built and tested.
            </p>
            <button
              type="button"
              onClick={() => navigate('/tools')}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>See {implementedTools.length} live tools</span>
            </button>
          </div>
        );
      }

      return (
        <ToolShell
          tool={activeTool}
          language={language}
          isFavorite={favorites.includes(activeTool.id)}
          onToggleFavorite={handleToggleFavorite}
          onNavigate={navigate}
          onReset={() => setResetKey((k) => k + 1)}
          shareQueryParams={shareParams}
        >
          <ToolRenderer
            toolId={activeTool.id}
            resetKey={resetKey}
            onShareParamsChange={setShareParams}
          />
        </ToolShell>
      );
    }

    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          We couldn&apos;t find a tool at <code className="font-mono text-xs">{path}</code>.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white min-h-[42px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#1f242b]">
      <Header
        currentPath={path}
        onNavigate={navigate}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          setSoundEnabled(next);
          setSoundEnabledState(next);
          playToggleSound(next);
        }}
        language={language}
        onChangeLanguage={setLanguage}
        enabledLanguages={adminOverrides.enabledLanguages}
        allTools={visibleTools}
      />

      <main className="flex-1">{renderContent()}</main>

      <Footer onNavigate={navigate} />

      <OfflineBanner />

      {requestToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300 shadow-lg"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{requestToast}</span>
        </div>
      )}
    </div>
  );
}
