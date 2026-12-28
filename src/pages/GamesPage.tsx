import { useMemo, useState } from 'react';
import { Gamepad2, Sparkles, Trophy } from 'lucide-react';
import { IMPLEMENTED_GAMES, PLANNED_GAMES, type GameDefinition } from '../data/games';
import { getGameHighScores, getRecentGames } from '../utils/storage';
import { playClick } from '../utils/sounds';

interface GamesPageProps {
  onNavigate: (path: string) => void;
}

const GENRES = ['All', 'Puzzle', 'Board', 'Arcade', 'Classic', 'Reflex'] as const;

export function GamesPage({ onNavigate }: GamesPageProps) {
  const [genre, setGenre] = useState<(typeof GENRES)[number]>('All');
  const highScores = useMemo(() => getGameHighScores(), []);
  const recentIds = useMemo(() => getRecentGames(), []);

  const recentGames = useMemo(
    () =>
      recentIds
        .map((id) => IMPLEMENTED_GAMES.find((g) => g.id === id))
        .filter((x): x is GameDefinition => Boolean(x)),
    [recentIds]
  );

  // Deterministic daily challenge based on date
  const dailyGame = useMemo(() => {
    const today = new Date();
    const dayIndex = today.getFullYear() * 366 + today.getMonth() * 31 + today.getDate();
    return IMPLEMENTED_GAMES[dayIndex % IMPLEMENTED_GAMES.length];
  }, []);

  const visibleGames = useMemo(
    () =>
      genre === 'All'
        ? IMPLEMENTED_GAMES
        : IMPLEMENTED_GAMES.filter((g) => g.genre === genre),
    [genre]
  );

  const openGame = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    playClick();
    onNavigate(`/games/${slug}`);
  };

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-5 py-5 sm:py-6">
      <div className="rounded-[6px] border border-[#dadde2] bg-white px-5 sm:px-8 py-6 sm:py-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2f7ec4]">
              <Gamepad2 className="w-4 h-4" aria-hidden="true" />
              <span>Games &amp; Entertainment</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Play Free Classic Browser Games
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {IMPLEMENTED_GAMES.length} fast, distraction-free games that run locally in your browser with keyboard &amp; touch controls, saved high scores, and optional sound (off by default).
            </p>
          </div>

          <a
            href={`/games/${dailyGame.slug}`}
            onClick={(e) => openGame(e, dailyGame.slug)}
            className="rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/80 px-4 py-3 text-left transition-colors shrink-0"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Daily Pick</span>
            </div>
            <p className="text-sm font-bold text-slate-900">{dailyGame.name}</p>
            <p className="text-xs text-slate-600">Play now →</p>
          </a>
        </header>

        {/* Recently Played */}
        {recentGames.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Recently Played
            </h2>
            <div className="flex flex-wrap gap-2">
              {recentGames.map((g) => (
                <a
                  key={g.id}
                  href={`/games/${g.slug}`}
                  onClick={(e) => openGame(e, g.slug)}
                  className="rounded-full border border-slate-200 bg-slate-50 hover:border-[#2f7ec4] hover:bg-sky-50 px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-colors"
                >
                  {g.name}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Genre Filters */}
        <nav aria-label="Filter games by genre" className="flex flex-wrap gap-1.5">
          {GENRES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setGenre(item)}
              aria-pressed={genre === item}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                genre === item
                  ? 'border-[#2f7ec4] bg-[#2f7ec4] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item}
            </button>
          ))}
        </nav>

        {/* Playable Games Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleGames.map((game) => {
            const best = highScores[game.id];
            return (
              <a
                key={game.id}
                href={`/games/${game.slug}`}
                onClick={(e) => openGame(e, game.slug)}
                className="group rounded-xl border border-slate-200 bg-white hover:border-[#2f7ec4] hover:shadow-md p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white font-bold text-sm"
                      style={{ backgroundColor: game.accentColor }}
                    >
                      {game.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {game.genre}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-[#2f7ec4] transition-colors">
                    {game.name}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {game.shortDescription}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="font-semibold text-[#2f7ec4] group-hover:underline">
                    Play now →
                  </span>
                  {typeof best === 'number' && game.scoreLabel && (
                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium tabular-nums">
                      <Trophy className="w-3 h-3" aria-hidden="true" />
                      {best}
                    </span>
                  )}
                </div>
              </a>
            );
          })}
        </section>

        {/* Roadmap Section (hidden automatically once all 15 games are live) */}
        {PLANNED_GAMES.length > 0 && (
          <section className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 space-y-3">
            <div className="space-y-0.5">
              <h2 className="text-sm font-semibold text-slate-800">Coming Next on the Roadmap</h2>
              <p className="text-xs text-slate-500">
                We never show unfinished games as playable. These classics are planned for future tested batches:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PLANNED_GAMES.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-500"
                >
                  {g.name} · Planned
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
