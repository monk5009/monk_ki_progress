import { useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import type { ToolDefinition } from '../types/registry';
import { CATEGORIES, getCategoryById } from '../data/categories';
import { GUIDES } from '../data/guides';
import {
  clearRecents,
  clearSearchHistory,
  isHistoryEnabled,
  setHistoryEnabled,
} from '../utils/storage';
import { ToolIcon } from '../utils/icons';
import { ToolCard } from '../components/ToolCard';
import { SearchBar } from '../components/SearchBar';

export function AllToolsPage({
  allTools,
  implementedTools,
  favorites,
  onToggleFavorite,
  onNavigate,
  onRequestMissingTool,
}: {
  allTools: ToolDefinition[];
  implementedTools: ToolDefinition[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onNavigate: (path: string) => void;
  onRequestMissingTool: (q: string) => void;
}) {
  const [filter, setFilter] = useState<'implemented' | 'all'>('implemented');
  const displayed = filter === 'implemented' ? implementedTools : allTools;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">All tools</h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {implementedTools.length} tools are live and ready to use today. Upcoming releases are clearly marked as planned.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 self-start">
          <button
            type="button"
            onClick={() => setFilter('implemented')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold min-h-[36px] ${
              filter === 'implemented'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Ready now ({implementedTools.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold min-h-[36px] ${
              filter === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Include roadmap ({allTools.length})
          </button>
        </div>
      </div>

      <div className="max-w-xl">
        <SearchBar
          tools={allTools}
          size="compact"
          onSelectTool={(slug) => onNavigate(`/${slug}`)}
          onRequestMissingTool={onRequestMissingTool}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {displayed.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isFavorite={favorites.includes(tool.id)}
            onToggleFavorite={onToggleFavorite}
            onOpen={(slug) => onNavigate(`/${slug}`)}
          />
        ))}
      </div>
    </div>
  );
}

export function CategoriesPage({
  allTools,
  favorites,
  onToggleFavorite,
  onNavigate,
}: {
  allTools: ToolDefinition[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onNavigate: (path: string) => void;
}) {
  const initialCat = new URLSearchParams(window.location.search).get('category') ?? 'all';
  const [selectedId, setSelectedId] = useState(initialCat);
  const selectedCategory = selectedId === 'all' ? undefined : getCategoryById(selectedId);
  const categoryTools =
    selectedId === 'all'
      ? allTools.filter((t) => t.implementationStatus === 'implemented')
      : allTools.filter((t) => t.categoryId === selectedId);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {selectedCategory ? selectedCategory.name : 'All 26 categories'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {selectedCategory
            ? selectedCategory.description
            : 'Our long-term global catalog structure organized across 25 everyday problem areas.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        <aside aria-label="Category list" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-2 max-h-[540px] overflow-y-auto scrollbar-thin">
          <button
            type="button"
            onClick={() => setSelectedId('all')}
            className={`w-full flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium min-h-[40px] ${
              selectedId === 'all'
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>All live tools</span>
            <span className="text-xs tabular-nums">
              {allTools.filter((t) => t.implementationStatus === 'implemented').length}
            </span>
          </button>
          {CATEGORIES.map((cat) => {
            const liveCount = allTools.filter(
              (t) => t.categoryId === cat.id && t.implementationStatus === 'implemented'
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedId(cat.id)}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm min-h-[40px] ${
                  selectedId === cat.id
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {liveCount > 0 ? liveCount : '—'}
                </span>
              </button>
            );
          })}
        </aside>

        <div className="space-y-6">
          {categoryTools.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={favorites.includes(tool.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpen={(slug) => onNavigate(`/${slug}`)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-8 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <ToolIcon name={selectedCategory?.iconName ?? 'Layers'} className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {selectedCategory?.name} is on our upcoming roadmap
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                We only publish tools that are genuinely built, accurate, and tested. Browse our 20 live utilities while future releases are built in stages.
              </p>
              <button
                type="button"
                onClick={() => setSelectedId('all')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 px-4 py-2 text-sm font-semibold text-white min-h-[40px]"
              >
                <span>Browse live tools</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SavedPage({
  implementedTools,
  favorites,
  recents,
  onToggleFavorite,
  onClearRecents,
  onNavigate,
}: {
  implementedTools: ToolDefinition[];
  favorites: string[];
  recents: string[];
  onToggleFavorite: (id: string) => void;
  onClearRecents: () => void;
  onNavigate: (path: string) => void;
}) {
  const [historyOn, setHistoryOn] = useState(() => isHistoryEnabled());

  const favTools = favorites
    .map((id) => implementedTools.find((t) => t.id === id))
    .filter((x): x is ToolDefinition => Boolean(x));
  const recentTools = recents
    .map((id) => implementedTools.find((t) => t.id === id))
    .filter((x): x is ToolDefinition => Boolean(x));

  const toggleHistory = () => {
    const next = !historyOn;
    setHistoryOn(next);
    setHistoryEnabled(next);
    if (!next) onClearRecents();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Saved &amp; recent tools
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Stored strictly on your own device in browser storage. Clear or pause anytime.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={historyOn}
              onChange={toggleHistory}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Remember recent tools &amp; searches</span>
          </label>
          <button
            type="button"
            onClick={() => {
              clearRecents();
              clearSearchHistory();
              onClearRecents();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[38px]"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear history</span>
          </button>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Saved favourites</h2>
        {favTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onOpen={(slug) => onNavigate(`/${slug}`)}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No saved tools yet. Tap the bookmark icon on any tool to keep it handy here.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recently used</h2>
        {recentTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={onToggleFavorite}
                onOpen={(slug) => onNavigate(`/${slug}`)}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {historyOn ? 'Tools you open will appear here for quick access.' : 'Recent history tracking is currently paused.'}
          </p>
        )}
      </section>
    </div>
  );
}

export function GuidesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Useful guides</h1>
        <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
          Plain-English walkthroughs for everyday math, measurement, image, and PDF tasks.
        </p>
      </div>

      <div className="space-y-6">
        {GUIDES.map((guide) => (
          <article
            key={guide.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {guide.categoryLabel} · {guide.readTime}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{guide.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{guide.summary}</p>
            </div>
            <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside leading-relaxed">
              {guide.steps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ol>
            <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
              <strong>Tip:</strong> {guide.tip}
            </p>
            <div>
              <a
                href={`/${guide.relatedToolSlug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/${guide.relatedToolSlug}`);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                <span>Open matching tool</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
