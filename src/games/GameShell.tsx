import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight, Trophy, Volume2, VolumeX } from 'lucide-react';
import { IMPLEMENTED_GAMES, type GameDefinition } from '../data/games';
import {
  getGameHighScore,
  isGameSoundEnabled,
  recordRecentGame,
  setGameSoundEnabled,
} from '../utils/storage';
import { playGameSelect } from '../utils/sounds';

interface GameShellProps {
  game: GameDefinition;
  highScoreVersion?: number;
  onNavigate: (path: string) => void;
  children: ReactNode;
}

export function GameShell({ game, highScoreVersion = 0, onNavigate, children }: GameShellProps) {
  const [gameSound, setGameSound] = useState<boolean>(() => isGameSoundEnabled());
  const [best, setBest] = useState<number | null>(() => getGameHighScore(game.id));

  useEffect(() => {
    recordRecentGame(game.id);
    setBest(getGameHighScore(game.id));
  }, [game.id, highScoreVersion]);

  const toggleGameSound = () => {
    const next = !gameSound;
    setGameSoundEnabled(next);
    setGameSound(next);
    if (next) playGameSelect();
  };

  const related = IMPLEMENTED_GAMES.filter((g) => g.id !== game.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1000px] px-3 sm:px-5 py-5 sm:py-6">
      <div className="rounded-[6px] border border-[#dadde2] bg-white px-4 sm:px-8 py-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-6">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="text-[#2f7ec4] hover:underline"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <a
              href="/games"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/games');
              }}
              className="text-[#2f7ec4] hover:underline"
            >
              Games
            </a>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-medium text-slate-800">{game.name}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/games')}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-[#2f7ec4] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Games</span>
          </button>
        </nav>

        {/* Title Header + Separate Game Sound & Best Score */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {game.name}
              </h1>
              <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {game.genre}
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-xl">{game.shortDescription}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {best !== null && game.scoreLabel && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 tabular-nums">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {game.scoreLabel}: {best}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={toggleGameSound}
              aria-pressed={gameSound}
              title={gameSound ? 'Game audio ON (click to mute)' : 'Game audio OFF (click to enable)'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                gameSound
                  ? 'border-[#2f7ec4] bg-sky-50 text-[#1b5a94]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {gameSound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{gameSound ? 'Game sound on' : 'Game sound off'}</span>
            </button>
          </div>
        </header>

        {/* Main Game Stage */}
        <section aria-label={`${game.name} game area`}>{children}</section>

        {/* Instructions & Controls */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 pt-5 text-sm">
          <div>
            <h2 className="font-semibold text-slate-900 mb-2">How to play</h2>
            <ol className="list-decimal list-inside space-y-1 text-slate-600 text-[13.5px]">
              {game.howToPlay.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 mb-2">Controls &amp; privacy</h2>
            <p className="text-[13.5px] text-slate-600 mb-2">
              <strong className="text-slate-800">Controls:</strong> {game.controls}
            </p>
            <p className="text-xs text-slate-500">
              High scores are saved locally in your browser only. Game sound stays off until you turn it on above.
            </p>
          </div>
        </section>

        {/* Related Games */}
        <section className="border-t border-slate-100 pt-5 space-y-2.5">
          <h2 className="text-sm font-semibold text-slate-900">More games to try</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {related.map((item) => (
              <a
                key={item.id}
                href={`/games/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/games/${item.slug}`);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-sky-50 hover:border-[#2f7ec4] px-3 py-2.5 transition-colors"
              >
                <p className="text-xs font-semibold text-[#2f7ec4]">{item.name}</p>
                <p className="text-[11px] text-slate-500">{item.genre}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
